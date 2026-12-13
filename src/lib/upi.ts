export const UPI_ID = "lakvya.limited04@kotak";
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

export function buildUpiParams({
  amount,
  note,
  txnRef,
}: {
  amount?: number | string;
  note?: string;
  txnRef?: string;
}): string {
  const params = new URLSearchParams({
    pa: UPI_ID,
    pn: PAYEE_NAME,
    cu: "INR",
  });

  if (amount !== undefined && amount !== "" && Number(amount) > 0) {
    params.append("am", Number(amount).toFixed(2));
  }
  if (note) {
    params.append("tn", note);
  }
  if (txnRef) {
    params.append("tr", txnRef);
  }

  return params.toString();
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
  note = "BRATT Order Payment",
  orderId,
  isAndroid = false,
}: {
  amount?: number | string;
  note?: string;
  orderId?: string;
  isAndroid?: boolean;
}) {
  const txnRef = orderId || `TXN_${Date.now()}`;
  const queryPart = buildUpiParams({ amount, note, txnRef });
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
