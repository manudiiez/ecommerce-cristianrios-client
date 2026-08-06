"use server";

import { api, type CreateOrderInput, type Order } from "@/lib/api";

export type CreateOrderResult = { ok: true; order: Order } | { ok: false; message: string };

export async function createOrderAction(input: CreateOrderInput): Promise<CreateOrderResult> {
  try {
    const order = await api.orders.create(input);
    return { ok: true, order };
  } catch (err) {
    console.error("[order-actions] createOrderAction failed", err);
    const message = err instanceof Error ? err.message : "No pudimos registrar el pedido. Probá de nuevo en unos minutos.";
    return { ok: false, message };
  }
}
