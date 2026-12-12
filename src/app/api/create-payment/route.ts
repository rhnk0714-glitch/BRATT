import { NextResponse } from "next/server";
import { createDirectUpiPayload } from "@/lib/upi";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { amount, note = "Payment", orderId } = body ?? {};

    if (amount !== undefined && (Number.isNaN(Number(amount)) || Number(amount) <= 0)) {
      return NextResponse.json(
        {
          success: false,
          message: "Amount must be a valid number greater than 0.",
        },
        { status: 400 }
      );
    }

    const payload = createDirectUpiPayload({ amount, note, orderId });
    return NextResponse.json({
      success: true,
      transactionRef: payload.transactionRef,
      payeeName: payload.payeeName,
      amount: payload.amount,
      links: payload.links,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }
}
