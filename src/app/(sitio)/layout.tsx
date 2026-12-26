import { payMode } from "@/server/pay";
import { Footer, Header } from "@/components/chrome";
import { MascotHelp } from "@/components/advisor";
import { home, me } from "@/server/auth";
import { demoMode } from "@/server/mode";
import { store } from "@/server/store";
export default async function L({ children }: { children: React.ReactNode }) {
  const u = await me();
  return <><Header real={!demoMode} who={u && { name: u.name, home: home[u.role] }} /><main id="contenido">{children}</main><Footer real={!demoMode} sells={(await payMode()) !== "off"} /><MascotHelp who={(await store.read()).creators.filter((c) => !c.suspended && c.pointId && c.socials.kick).slice(0, 12).map(({ handle, name, avatar }) => ({ handle, name, avatar }))} /></>;
}
