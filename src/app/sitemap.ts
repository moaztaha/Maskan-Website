
import type { MetadataRoute } from "next";
import { prisma } from "@/server/db/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.SITE_URL ?? "https://maskan-website-seven.vercel.app";

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
    },
    {
      url: `${siteUrl}/properties?purpose=SALE`,
    },
    {
      url: `${siteUrl}/properties?purpose=RENT`,
    },
    {
      url: `${siteUrl}/contact`,
    },
  ];

  const properties = await prisma.property.findMany({
    where: {
      status: {
        in: ["PUBLISHED", "SOLD"],
      },
    },
    select: {
      slug: true,
    },
  });

  const propertyPages: MetadataRoute.Sitemap = properties.map(
    (property) => ({
      url: `${siteUrl}/properties/${property.slug}`,
    }),
  );

  return [...staticPages, ...propertyPages];
}
