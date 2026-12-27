import type { NextConfig } from "next";
import path from "node:path";

const dev = process.env.NODE_ENV !== "production";
const csp = [
  "default-src 'self'", `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob: https://images.unsplash.com",
  "font-src 'self'", `connect-src 'self'${dev ? " ws:" : ""}`, "frame-src 'self'", "frame-ancestors 'self'", "base-uri 'self'", "form-action 'self'", "object-src 'none'",
].join("; ");
const config: NextConfig = {
  turbopack: { root: path.resolve(".") },
  devIndicators: false,
  poweredByHeader: false,
  headers: async () => [{
    source: "/:path*",
    headers: [
      { key: "Content-Security-Policy", value: csp }, ...(dev ? [] : [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]), { key: "X-Frame-Options", value: "SAMEORIGIN" }, { key: "Referrer-Policy", value: "same-origin" },
      { key: "Permissions-Policy", value: "geolocation=(), camera=(), microphone=()" },
    ],
  }],
};
export default config;
