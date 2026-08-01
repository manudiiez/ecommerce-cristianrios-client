import { CartPageClient } from "@/components/features/cart/cart-page-client";
import { api, DEFAULT_STORE, safeCall } from "@/lib/api";

export default async function PedidoPage() {
  const store = await safeCall(() => api.store.get(), DEFAULT_STORE, "store.get (pedido)");
  return <CartPageClient store={store} />;
}
