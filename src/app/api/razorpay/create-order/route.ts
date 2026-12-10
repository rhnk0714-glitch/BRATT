import { NextResponse } from "next/server";

interface CreateOrderRequestBody {
  amountInRupees?: number;
  receipt?: string;
  notes?: Record<string, string>;
}

interface RazorpayOrderApiResponse {
  id: string;
  amount: number;
  currency: string;
  status?: string;
  error?: {
    description?: string;
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateOrderRequestBody;
    const amountInRupees = Number(body.amountInRupees);

    if (!Number.isFinite(amountInRupees) || amountInRupees <= 0) {
      return NextResponse.json(
        { error: "A valid positive amountInRupees is required." },
        { status: 400 }
      );
    }

    const amountInPaise = Math.round(amountInRupees * 100);
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() ?? "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? "";

    // Instant fallback to Demo Checkout Mode when live/test Razorpay credentials aren't configured
    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          demoMode: true,
          orderId: "order_demo_" + Date.now(),
          amount: amountInPaise,
          currency: "INR",
          keyId: "rzp_test_demo_bratt",
        },
        { status: 200 }
      );
    }

    const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const receipt = (body.receipt?.trim() || `bratt_rcpt_${Date.now()}`).slice(0, 40);

    const razorpayResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: "INR",
        receipt,
        notes: body.notes ?? { brand: "BRATT", drop: "DROP_26" },
      }),
      cache: "no-store",
    });

    const data = (await razorpayResponse.json()) as RazorpayOrderApiResponse;

    if (!razorpayResponse.ok || !data.id) {
      return NextResponse.json(
        {
          error:
            data.error?.description ||
            "Unable to initialize Razorpay order. Please check your API keys.",
        },
        { status: razorpayResponse.status || 502 }
      );
    }

    return NextResponse.json(
      {
        demoMode: false,
        orderId: data.id,
        amount: data.amount,
        currency: data.currency,
        keyId,
      },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected error creating order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
