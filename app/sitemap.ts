import type { MetadataRoute } from "next";
import { SITE_URL } from "./site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/16competitive", "/privacy", "/terms"].map((path) => ({
    url: new URL(path, SITE_URL).href,
  }));
}
