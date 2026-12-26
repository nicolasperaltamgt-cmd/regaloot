import { Title } from "@/components/chrome";
import { ProfileEditor } from "@/components/profile-editor";
import { demoMode } from "@/server/mode";
import { DeleteAccount } from "@/components/ask";
import { creatorData } from "@/server/creator";
export default async function P() { const { c } = await creatorData(); return <><Title sub="Así te ve tu comunidad.">Perfil y privacidad</Title><ProfileEditor real={!demoMode} c={{ handle: c.handle, name: c.name, bio: c.bio, avatar: c.avatar, cover: c.cover, accent: c.accent, niche: c.niche, socials: c.socials, demo: c.demo, privacy: c.privacy }} />{!demoMode && <><p className="mt-10"><a className="btn btn-line btn-sm" href="/api/mis-datos" download>Descargar mis datos</a></p><DeleteAccount /></>}</>; }
