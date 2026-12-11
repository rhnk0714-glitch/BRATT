export const UPI_ID = "9316129161@pthdfc";
export const PAYEE_NAME = "BRATT";

export type UpiAppKey = "any" | "gpay" | "phonepe" | "paytm" | "bhim";

export interface UpiAppLinks {
  any: string;
  gpay: string;
  phonepe: string;
  paytm: string;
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

export function getAppLinks(queryPart: string): UpiAppLinks {
  return {
    any: `upi://pay?${queryPart}`,
    gpay: `tez://upi/pay?${queryPart}`,
    phonepe: `phonepe://pay?${queryPart}`,
    paytm: `paytmmp://pay?${queryPart}`,
    bhim: `bhim://upi/pay?${queryPart}`,
  };
}

export function createDirectUpiPayload({
  amount,
  note = "BRATT Order Payment",
  orderId,
}: {
  amount?: number | string;
  note?: string;
  orderId?: string;
}) {
  const txnRef = orderId || `TXN_${Date.now()}`;
  const queryPart = buildUpiParams({ amount, note, txnRef });
  const links = getAppLinks(queryPart);

  return {
    success: true,
    transactionRef: txnRef,
    upiId: UPI_ID,
    payeeName: PAYEE_NAME,
    amount:
      amount !== undefined && amount !== "" && Number(amount) > 0
        ? Number(amount).toFixed(2)
        : "Dynamic",
    queryPart,
    links,
  };
}
