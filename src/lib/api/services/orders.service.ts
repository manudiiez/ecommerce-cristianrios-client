import { mapOrder, type PayloadOrder, type PayloadOrderItem } from "../payload/adapters";
import { payloadPost } from "../payload/client";
import type { CartLine, Order, OrderForm } from "../types";

export interface CreateOrderInput {
  items: CartLine[];
  form: OrderForm;
}

export interface OrdersService {
  create(input: CreateOrderInput): Promise<Order>;
}

function toOrderItem(line: CartLine): PayloadOrderItem {
  const type: PayloadOrderItem["type"] = line.isKit ? "kit" : "product";
  const base: PayloadOrderItem = {
    type,
    refId: line.id,
    name: line.name,
    unitPrice: line.price,
    qty: line.qty,
  };
  if (type === "product" && line.world === "tienda") {
    // Tienda: sin tamaño ni acabado. El servidor calcula el precio y completa
    // variantLabel a partir de variantId.
    if (line.variantId) base.variantId = line.variantId;
  } else if (type === "product") {
    // En Holístico el servidor ignora el tamaño (cobra el precio del producto
    // y completa sizeSlug/sizeLabel), así que ahí solo es obligatoria la terminación.
    if (!line.finishId || (!line.sizeId && line.world !== "holistico")) {
      throw new Error(`Falta tamaño o terminación para "${line.name}" — volvé a agregarlo al pedido.`);
    }
    if (line.sizeId) base.sizeSlug = line.sizeId;
    base.finishSlug = line.finishId;
    base.sizeLabel = line.sizeLabel;
    base.finishLabel = line.finishLabel;
  }
  return base;
}

export const ordersService: OrdersService = {
  async create(input) {
    const res = await payloadPost<{ doc: PayloadOrder; message: string }>("/orders", {
      form: input.form,
      items: input.items.map(toOrderItem),
    });
    return mapOrder(res.doc);
  },
};
