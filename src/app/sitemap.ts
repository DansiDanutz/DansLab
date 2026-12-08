import type { MetadataRoute } from "next";

const BASE = "https://danslab.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: `${BASE}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/ecosystem`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/lab`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/semeclaw`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/GGPokerAdmin`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/story`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/history`, lastModified, changeFrequency: "hourly", priority: 0.9 },
    { url: `${BASE}/videos`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/shipped`, lastModified, changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE}/status`, lastModified, changeFrequency: "hourly", priority: 0.6 },
    { url: `${BASE}/contact`, lastModified, changeFrequency: "yearly", priority: 0.6 },
  ];
}
