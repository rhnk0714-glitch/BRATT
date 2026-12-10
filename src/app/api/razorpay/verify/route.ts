import crypto from "crypto";
import { NextResponse } from "next/server";

interface VerifyPaymentRequestBody {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  demoMode?: boolean;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as VerifyPaymentRequestBody;
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      demoMode,
    } = body;

    const secret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? "";

    if (demoMode || !secret) {
      return NextResponse.json(
        {
          verified: true,
          demoMode: true,
          paymentId: razorpay_payment_id || "pay_demo_" + Date.now(),
        },
        { status: 200 }
      );
    }

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        {
          verified: false,
          error: "Missing Razorpay payment verification parameters.",
        },
        { status: 400 }
      );
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "utf8");
    const receivedBuffer = Buffer.from(razorpay_signature, "utf8");

    const verified =
      expectedBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

    return NextResponse.json(
      {
        verified,
        demoMode: false,
        paymentId: razorpay_payment_id,
      },
      { status: verified ? 200 : 400 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Payment verification failed.";
    return NextResponse.json(
      { verified: false, error: message },
      { status: 500 }
    );
  }
}
