import { Title } from "@/components/chrome";
import { ProductEditor } from "@/components/product-editor";
import { merchantData } from "@/server/merchant";
export default async function P() { const { products } = await merchantData(); return <><Title sub="Los cambios de precio valen para las compras nuevas.">Productos</Title><ProductEditor products={products} /></>; }
