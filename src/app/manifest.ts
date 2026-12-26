import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
export default function manifest(): MetadataRoute.Manifest { return { name: brand.name, short_name: brand.name, description: brand.slogan, start_url: "/", scope: "/", display: "standalone", lang: "es-AR", background_color: brand.dark, theme_color: brand.dark, icons: [{ src: "/icono-192.png", sizes: "192x192", type: "image/png" }, { src: "/icono-512.png", sizes: "512x512", type: "image/png" }, { src: "/icono-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }] }; }
