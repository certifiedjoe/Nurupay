
import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type NuruPayEvent = {
  id: string;
  type: string;
  data?: {
    id?: string;
    status?: string;
    amount?: number;
    currency?: string;
  };
};

function verifySignature(
  rawBody: string,
  header: string | null,
  secret: string
): boolean {
  if (!header) return false;

  const parts = Object.fromEntries(
    header.split(",").map((part) => {
      const index = part.indexOf("=");
      return index === -1
        ? [part.trim(), ""]
        : [
            part.slice(0, index).trim(),
            part.slice(index + 1).trim(),
          ];
    })
  );

  const timestamp = Number(parts.t);
  const signature = parts.v1;

  if (!Number.isInteger(timestamp) || !signature) return false;

  // Reject webhook requests older than five minutes.
  if (Math.abs(Date.now() / 1000 - timestamp) > 300) {
    return false;
  }

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;

  const expectedBuffer = Buffer.from(expected, "hex");
  const receivedBuffer = Buffer.from(signature, "hex");

  return (
    expectedBuffer.length === receivedBuffer.length &&
    timingSafeEqual(expectedBuffer, receivedBuffer)
  );
}

export async function POST(request: NextRequest) {
  const secret = process.env.NURUPAY_WEBHOOK_SECRET;

  if (!secret) {
    console.error("NURUPAY_WEBHOOK_SECRET is missing.");
    return NextResponse.json(
      { received: false },
      { status: 500 }
    );
  }

  // Verify the exact raw body before parsing JSON.
  const rawBody = await request.text();
  const signature = request.headers.get("NuruPay-Signature");

  if (!verifySignature(rawBody, signature, secret)) {
    return NextResponse.json(
      { received: false, message: "Invalid webhook signature." },
      { status: 401 }
    );
  }

  let event: NuruPayEvent;

  try {
    event = JSON.parse(rawBody) as NuruPayEvent;
  } catch {
    return NextResponse.json(
      { received: false, message: "Invalid JSON." },
      { status: 400 }
    );
  }

  if (!event.id || !event.type || !event.data?.id) {
    return NextResponse.json(
      { received: false, message: "Missing event fields." },
      { status: 400 }
    );
  }

  const supportedEvents = [
    "collection.succeeded",
    "collection.failed",
    "collection.expired",
  ];

  if (!supportedEvents.includes(event.type)) {
    // Acknowledge events this endpoint does not handle.
    return NextResponse.json({ received: true });
  }

  try {
    // Find the local session using NuruPay's collection ID.
    const session = await prisma.paymentSession.findUnique({
      where: { nurupayCollectionId: event.data.id },
    });

    if (!session) {
      // Acknowledge unknown collections to avoid endless retries.
      console.warn("NuruPay event has no matching payment session:", {
        eventId: event.id,
        collectionId: event.data.id,
      });

      return NextResponse.json({
        received: true,
        message: "No matching payment session.",
      });
    }

    // Do not accept a success event if its amount or currency
    // conflicts with the amount expected for this payment session.
    if (
      event.type === "collection.succeeded" &&
      (
        event.data.amount !== session.amount ||
        (event.data.currency &&
          event.data.currency.toUpperCase() !== session.currency)
      )
    ) {
      console.error("NuruPay amount/currency mismatch:", {
        eventId: event.id,
        sessionId: session.sessionId,
      });

      return NextResponse.json(
        { received: false, message: "Payment amount mismatch." },
        { status: 400 }
      );
    }

    // Save the event and update the session atomically.
    // The unique event ID also prevents duplicate processing.
    await prisma.$transaction(async (tx) => {
      await tx.webhookEvent.create({
        data: {
          id: event.id,
          eventType: event.type,
          reference: event.data!.id!,
        },
      });

      // Never downgrade an already-paid session.
      if (session.status === "PAID") return;

      if (event.type === "collection.succeeded") {
        await tx.paymentSession.update({
          where: { sessionId: session.sessionId },
          data: {
            status: "PAID",
            paidAt: session.paidAt ?? new Date(),
          },
        });
      } else if (
        event.type === "collection.failed" ||
        event.type === "collection.expired"
      ) {
        await tx.paymentSession.update({
          where: { sessionId: session.sessionId },
          data: {
            status:
              event.type === "collection.failed"
                ? "FAILED"
                : "EXPIRED",
          },
        });
      }
    });

    return NextResponse.json({ received: true });
  } catch (error) {
    // A duplicate event ID may cause a unique-constraint error.
    // Return success for duplicates so NuruPay stops retrying them.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json({
        received: true,
        duplicate: true,
      });
    }

    console.error("NuruPay webhook processing failed:", error);

    return NextResponse.json(
      { received: false },
      { status: 500 }
    );
  }
}
