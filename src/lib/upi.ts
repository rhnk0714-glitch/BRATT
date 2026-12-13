export const UPI_ID = "9316129161@yescred";
export const PAYEE_NAME = "BRATT";

export type UpiAppKey = "gpay" | "phonepe" | "paytm" | "mobikwik" | "bhim" | "any";

export interface UpiAppLinks {
  any: string;
  gpay: string;
  phonepe: string;
  paytm: string;
  mobikwik: string;
  bhim: string;
}

/**
 * Builds a strict NPCI-compatible UPI query string:
 * - Preserves literal '@' inside `pa` (some UPI apps like BHIM fail to resolve '%40')
 * - Uses '%20' instead of '+' for spaces
 * - Strips apostrophes/punctuation from `tn` so UPI app note parsers never choke
 * - Omits merchant-only `tr` / `mc` params which cause NPCI apps to block personal P2P VPAs
 */
export function buildUpiParams({
  amount,
  note,
}: {
  amount?: number | string;
  note?: string;
  txnRef?: string;
}): string {
  const parts: string[] = [
    `pa=${UPI_ID.trim()}`,
    `pn=${encodeURIComponent(PAYEE_NAME)}`,
  ];

  if (amount !== undefined && amount !== "" && Number(amount) > 0) {
    parts.push(`am=${Number(amount).toFixed(2)}`);
  }

  parts.push("cu=INR");

  if (note) {
    const cleanNote = note
      .replace(/[^a-zA-Z0-9 ]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 40);
    if (cleanNote) {
      parts.push(`tn=${encodeURIComponent(cleanNote)}`);
    }
  }

  return parts.join("&");
}

export function getAppLinks(queryPart: string, isAndroid = false): UpiAppLinks {
  if (isAndroid) {
    return {
      any: `upi://pay?${queryPart}`,
      gpay: `intent://pay?${queryPart}#Intent;scheme=upi;package=com.google.android.apps.nbu.paisa.user;end`,
      phonepe: `intent://pay?${queryPart}#Intent;scheme=upi;package=com.phonepe.app;end`,
      paytm: `intent://pay?${queryPart}#Intent;scheme=upi;package=net.one97.paytm;end`,
      mobikwik: `intent://pay?${queryPart}#Intent;scheme=upi;package=com.mobikwik_new;end`,
      bhim: `intent://pay?${queryPart}#Intent;scheme=upi;package=in.org.npci.upiapp;end`,
    };
  }

  return {
    any: `upi://pay?${queryPart}`,
    gpay: `tez://upi/pay?${queryPart}`,
    phonepe: `phonepe://pay?${queryPart}`,
    paytm: `paytmmp://pay?${queryPart}`,
    mobikwik: `mobikwik://upi/pay?${queryPart}`,
    bhim: `bhim://upi/pay?${queryPart}`,
  };
}

export function createDirectUpiPayload({
  amount,
  note = "BRATT Order",
  orderId,
  isAndroid = false,
}: {
  amount?: number | string;
  note?: string;
  orderId?: string;
  isAndroid?: boolean;
}) {
  const txnRef = orderId || `TXN${Date.now()}`;
  const queryPart = buildUpiParams({ amount, note });
  const links = getAppLinks(queryPart, isAndroid);

  return {
    success: true,
    transactionRef: txnRef,
    payeeName: PAYEE_NAME,
    amount:
      amount !== undefined && amount !== "" && Number(amount) > 0
        ? Number(amount).toFixed(2)
        : "Dynamic",
    queryPart,
    links,
  };
}

/**
 * Validates Indian NPCI 12-digit numeric UPI UTR / Reference numbers
 * and rejects obvious placeholder sequences (e.g. 000000000000, 123456789012).
 */
export function validateUpiUtr(utr: string): { valid: boolean; reason?: string } {
  const cleaned = utr.trim();
  if (!/^\d{12}$/.test(cleaned)) {
    return {
      valid: false,
      reason: "Enter the exact 12-digit numeric UPI UTR / Reference No. from your payment receipt.",
    };
  }
  if (/^(\d)\1{11}$/.test(cleaned)) {
    return {
      valid: false,
      reason: "Invalid UTR number — repeated digits are not a real bank reference.",
    };
  }
  if (cleaned === "123456789012" || cleaned === "987654321098") {
    return {
      valid: false,
      reason: "Invalid UTR number — enter your genuine 12-digit UPI receipt reference.",
    };
  }
  return { valid: true };
}
