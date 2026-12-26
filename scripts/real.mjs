// Versión real en esta computadora: base propia (.data/real.json) y sin datos de ejemplo. La clave de administración queda en .env.real
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
if (!existsSync(".env.real")) writeFileSync(".env.real", `DEMO_MODE=false\nSESSION_SECRET=${randomBytes(32).toString("hex")}\nADMIN_EMAIL=admin@regaloot.local\nADMIN_PASSWORD=${randomBytes(12).toString("base64url")}\nREGALOOT_DATA_DIR=.data\nCOOKIE_SECURE=false\n`, { mode: 0o600 });
const env = Object.fromEntries(readFileSync(".env.real", "utf8").split(/\r?\n/).filter((l) => /^\w+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", process.env.PORT ?? "3220"], { stdio: "inherit", env: { ...process.env, ...env } }).on("exit", (c) => process.exit(c ?? 0));
