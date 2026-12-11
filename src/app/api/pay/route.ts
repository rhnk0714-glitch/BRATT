import { NextRequest, NextResponse } from "next/server";
import { buildUpiParams, getAppLinks, UpiAppKey } from "@/lib/upi";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const amount = searchParams.get("amount") ?? undefined;
  const note = searchParams.get("note") || "Payment";
  const targetApp = (searchParams.get("app") || "any").toLowerCase() as UpiAppKey;

  const queryPart = buildUpiParams({
    amount,
    note,
    txnRef: `TXN_${Date.now()}`,
  });
  const links = getAppLinks(queryPart);
  const redirectUrl = links[targetApp] || links.any;

  return NextResponse.redirect(redirectUrl, 302);
}
