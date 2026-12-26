import type { Social } from "@/domain/types";
const base: Record<Social, [string, string]> = { kick: ["Kick", "https://kick.com/"], twitch: ["Twitch", "https://twitch.tv/"], youtube: ["YouTube", "https://youtube.com/@"], instagram: ["Instagram", "https://instagram.com/"], tiktok: ["TikTok", "https://tiktok.com/@"] };
/** En los perfiles ficticios no se enlaza: esos usuarios podrían ser de otra persona. */
export function Socials({ s, demo }: { s: Partial<Record<Social, string>>; demo: boolean }) {
  return <ul className="flex flex-wrap gap-2">{(Object.keys(base) as Social[]).filter((k) => s[k]).map((k) => <li key={k}>{demo ? <span className={`tag py-1.5 text-sm ${k === "kick" ? "bg-brand text-onbrand" : "bg-surface"}`}>{base[k][0]}</span> : <a className={`tag min-h-11 px-4 text-sm ${k === "kick" ? "bg-brand text-onbrand" : "bg-surface hover:bg-raised"}`} target="_blank" rel="noopener noreferrer nofollow" href={base[k][1] + encodeURIComponent(s[k]!.replace(/^@/, ""))}>{base[k][0]}</a>}</li>)}</ul>;
}
