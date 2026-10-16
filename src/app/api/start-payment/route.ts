
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { createCollection } from "@/lib/payment";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const phone =
      typeof body.phone === "string" ? body.phone.trim() : "";

    // Accept Tanzanian mobile numbers such as 0712345678,
    // 255712345678, or +255712345678.
    const normalizedPhone = phone.replace(/[\s-]/g, "");
   const validPhone =
  /^(?:0\d{9}|255\d{9}|\+255\d{9})$/.test(normalizedPhone);
  
    if (!validPhone) {
      return NextResponse.json(
        { success: false, message: "Enter a valid Tanzanian phone number." },
        { status: 400 }
      );
    }

    const amount = Number(process.env.NURUPAY_EXPECTED_AMOUNT_TZS);

    if (!Number.isSafeInteger(amount) || amount < 500) {
      return NextResponse.json(
        { success: false, message: "Payment amount is not configured correctly." },
        { status: 500 }
      );
    }

    const sessionId = crypto.randomUUID();

    await prisma.paymentSession.create({
      data: {
        sessionId,
        amount,
        currency: "TZS",
        status: "PENDING",
      },
    });

 console.log("[PAYMENT] Database session created:", sessionId);
console.log("[PAYMENT] Sending collection request to NuruPay");

let collection;

try {
  collection = await createCollection({
    amount,
    phone: normalizedPhone,
    reference: sessionId,
    idempotencyKey: crypto.randomUUID(),
  });

  console.log("[PAYMENT] NuruPay response received:", {
    hasData: Boolean(collection?.data),
    hasId: Boolean(collection?.data?.id ?? collection?.id),
    status: collection?.data?.status ?? collection?.status,
  });
} catch (error) {
  console.error("[PAYMENT] NuruPay request failed:", error);
  throw error;
}

    const collectionData = collection.data ?? collection;
    const collectionId = collectionData.id;

    if (typeof collectionId !== "string" || !collectionId) {
      console.error("Unexpected NuruPay collection response:", collection);
      throw new Error("NuruPay did not return a collection ID.");
    }
await prisma.paymentSession.update({
  where: { sessionId },
  data: {
    nurupayCollectionId: collectionId,
  },
});
    const cookieStore = await cookies();

    cookieStore.set("payment_session", sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60,
    });

    return NextResponse.json(
      {
        success: true,
        sessionId,
        collectionId,
        amount,
        currency: "TZS",
        status: collectionData.status ?? "pending",
        message: "Check your phone to approve the payment.",
      },
      { status: 201 }
    );
  
  } catch (error) {
    console.error("Failed to start NuruPay payment:");
    console.dir(error, { depth: 10 });

    if (error instanceof Error) {
      console.error("Error message:", error.message);
      console.error("Error cause:", error.cause);
      console.error("Stack:", error.stack);
    }

    return NextResponse.json(
      {
        success: false,
        message: "Could not start payment. Please try again.",
      },
      { status: 500 }
    );
  }
  }