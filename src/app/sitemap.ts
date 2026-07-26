import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://lumagram.luminary-dev.xyz",
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: "https://lumagram.luminary-dev.xyz/app",
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: "https://lumagram.luminary-dev.xyz/docs",
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
