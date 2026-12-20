import "server-only";
import { RULES } from "./catalog";

export type OrderStatus = "pending_payment" | "waiting_verification" | "paid" | "rejected" | "expired";

export type OrderRow = {
  id: string;
  order_no: string;
  access_token_hash: string;
  customer_name: string;
  customer_email: string;
  customer_whatsapp: string;
  product_slug: string;
  product_name: string;
  variant: "weekday" | "weekend";
  quantity: number;
  unit_price: number;
  total_amount: number;
  status: OrderStatus;
  sender_name: string | null;
  proof_path: string | null;
  transferred_at: string | null;
  verify_deadline: string | null;
  verified_at: string | null;
  reject_reason: string | null;
  notified_at: string | null;
  created_at: string;
};

export type VoucherRow = {
  code: string;
  product_name: string;
  variant: "weekday" | "weekend";
  status: "active" | "redeemed";
  issued_at: string;
  expires_at: string;
  redeemed_at: string | null;
};

/** Unpaid orders lapse after RULES.unpaidExpiryHours. */
export function effectiveStatus(o: Pick<OrderRow, "status" | "created_at">): OrderStatus {
  if (o.status === "pending_payment") {
    const age = Date.now() - new Date(o.created_at).getTime();
    if (age > RULES.unpaidExpiryHours * 3600_000) return "expired";
  }
  return o.status;
}

export function voucherState(v: Pick<VoucherRow, "status" | "expires_at">) {
  if (v.status === "redeemed") return "redeemed" as const;
  if (new Date(v.expires_at).getTime() <= Date.now()) return "expired" as const;
  return "active" as const;
}

/** Shape safe to send to the customer's browser. */
export function publicOrder(o: OrderRow, vouchers: VoucherRow[]) {
  return {
    id: o.id,
    orderNo: o.order_no,
    customerName: o.customer_name,
    productSlug: o.product_slug,
    productName: o.product_name,
    variant: o.variant,
    quantity: o.quantity,
    unitPrice: o.unit_price,
    totalAmount: o.total_amount,
    status: effectiveStatus(o),
    hasProof: !!o.proof_path,
    transferredAt: o.transferred_at,
    verifyDeadline: o.verify_deadline,
    verifiedAt: o.verified_at,
    rejectReason: o.reject_reason,
    createdAt: o.created_at,
    vouchers: vouchers.map((v) => ({
      code: v.code,
      variant: v.variant,
      expiresAt: v.expires_at,
      state: voucherState(v),
      redeemedAt: v.redeemed_at,
    })),
  };
}
export type PublicOrder = ReturnType<typeof publicOrder>;
