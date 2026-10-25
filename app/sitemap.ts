import type { MetadataRoute } from "next";
import { SITE_URL } from "./site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/16competitive", "/16competitive/programs", "/privacy", "/terms"].map((path) => ({
    url: new URL(path, SITE_URL).href,
  }));
}
