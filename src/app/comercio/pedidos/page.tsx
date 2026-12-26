import { Title } from "@/components/chrome";
import { MerchantOrders } from "@/components/merchant-orders";
import { day } from "@/domain/views";
import { merchantData } from "@/server/merchant";
export default async function P() { const { orders } = await merchantData(); return <><Title sub="Prepará el paquete y pegale solo el código. No necesitás saber para quién es.">Pedidos</Title><MerchantOrders orders={orders.map((o) => ({ ...o, day: day(o.at) }))} /></>; }
