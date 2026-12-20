import type { MetadataRoute } from "next";
import { serverServices } from "@/services/server";
import { absoluteUrl } from "@/lib/site";

const staticRoutes: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/menu", changeFrequency: "weekly", priority: 0.9 },
  { path: "/restaurant", changeFrequency: "weekly", priority: 0.9 },
  { path: "/bakery", changeFrequency: "weekly", priority: 0.9 },
  { path: "/bread", changeFrequency: "weekly", priority: 0.9 },
  { path: "/cakes", changeFrequency: "weekly", priority: 0.9 },
  { path: "/products", changeFrequency: "weekly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
  { path: "/enquiries", changeFrequency: "monthly", priority: 0.7 },
  { path: "/careers", changeFrequency: "weekly", priority: 0.8 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const roles = await serverServices.careers.listOpenRoles();
  let products: Awaited<ReturnType<typeof serverServices.catalogue.listProducts>> = [];
  try {
    products = await serverServices.catalogue.listProducts();
  } catch {
    products = [];
  }

  return [
    ...staticRoutes.map((route) => ({
      url: absoluteUrl(route.path),
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...products.map((product) => ({
      url: absoluteUrl(`/products/${product.slug}`),
      changeFrequency: "weekly" as const,
      priority: product.featured ? 0.8 : 0.6,
    })),
    ...roles.map((role) => ({
      url: absoluteUrl(`/careers/${role.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}
