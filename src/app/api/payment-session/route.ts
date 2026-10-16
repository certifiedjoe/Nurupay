
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

export async function POST() {
  const amount = Number(process.env.SNIPPE_EXPECTED_AMOUNT_TZS);

  if (!Number.isSafeInteger(amount) || amount < 500) {
    return NextResponse.json(
      {
        success: false,
        message: "Payment amount must be configured to at least 500 TZS.",
      },
      { status: 500 }
    );
  }

  try {
    const session = await prisma.paymentSession.create({
      data: {
        sessionId: crypto.randomUUID(),
        amount,
        currency: "TZS",
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        success: true,
        sessionId: session.sessionId,
        amount: session.amount,
        currency: session.currency,
        status: session.status,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create payment session:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Could not create payment session.",
      },
      { status: 500 }
    );
  }
}
