import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { getCollectionStatus } from "@/lib/payment";
import { setAccessCookie } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("payment_session")?.value;

    if (!sessionId) {
      return NextResponse.json(
        { success: false, paid: false, message: "No payment session found." },
        { status: 401 }
      );
    }

    const session = await prisma.paymentSession.findUnique({
      where: { sessionId },
    });

    if (!session) {
      return NextResponse.json(
        { success: false, paid: false, message: "Payment session not found." },
        { status: 404 }
      );
    }

    // If already confirmed in the database, restore access and return the
    // stable session ID and amount needed by the browser Pixel event.
    if (session.status === "PAID") {
      await setAccessCookie(sessionId);
      return NextResponse.json({
        success: true,
        paid: true,
        status: "PAID",
        sessionId: session.sessionId,
        amount: session.amount,
        currency: session.currency || "TZS",
        message: "Payment already confirmed.",
      });
    }

    const collectionId = session.nurupayCollectionId;
    if (!collectionId) {
      return NextResponse.json({
        success: true,
        paid: false,
        status: session.status,
        message: "Payment is still being initialized.",
      });
    }

    const result = await getCollectionStatus(collectionId);
    const payment = result?.data ?? result;

    console.log("[PAYMENT] Collection verification:", {
      sessionId,
      databaseCollectionId: collectionId,
      providerCollectionId: payment?.id,
      providerReference: payment?.reference,
      providerStatus: payment?.status,
      providerMode: payment?.mode,
      completedAt: payment?.completed_at,
    });

    const providerStatus =
      typeof payment?.status === "string"
        ? payment.status.trim().toLowerCase()
        : "";

    const successfulStatuses = [
      "paid",
      "success",
      "successful",
      "succeeded",
      "completed",
    ];

    if (successfulStatuses.includes(providerStatus)) {
      const paidSession = await prisma.paymentSession.update({
        where: { sessionId },
        data: {
          status: "PAID",
          paidAt: session.paidAt ?? new Date(),
        },
      });

      await setAccessCookie(sessionId);

      return NextResponse.json({
        success: true,
        paid: true,
        status: "PAID",
        sessionId: paidSession.sessionId,
        amount: paidSession.amount,
        currency: paidSession.currency || "TZS",
        message: "Payment confirmed. Access granted.",
      });
    }

    if (["failed", "expired", "cancelled", "canceled"].includes(providerStatus)) {
      const newStatus =
        providerStatus === "expired"
          ? "EXPIRED"
          : providerStatus === "failed" ||
              providerStatus === "cancelled" ||
              providerStatus === "canceled"
            ? "FAILED"
            : session.status;

      if (newStatus !== session.status) {
        await prisma.paymentSession.update({
          where: { sessionId },
          data: { status: newStatus },
        });
      }

      return NextResponse.json({
        success: true,
        paid: false,
        status: newStatus,
        message: "The payment was not completed successfully.",
      });
    }

    return NextResponse.json({
      success: true,
      paid: false,
      status: session.status,
      providerStatus,
      message: "Payment has not been confirmed yet.",
    });
  } catch (error) {
    console.error("[PAYMENT] Status check failed:", error);
    return NextResponse.json(
      {
        success: false,
        paid: false,
        message: "Unable to verify payment right now.",
      },
      { status: 502 }
    );
  }
}
