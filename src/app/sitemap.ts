import type { MetadataRoute } from "next";

import { readLastModifiedDates } from "@/i18n/last-modified";
import { getRouteDefinition, listLocalizedRoutes } from "@/i18n/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = listLocalizedRoutes();
  const dates = readLastModifiedDates(routes);
  return routes.map((route, index) => {
    const { sitemap: sitemapConfig } = getRouteDefinition(route.routeId);
    return {
      url: route.canonicalUrl,
      lastModified: dates?.[index],
      changeFrequency: sitemapConfig.changeFrequency,
      priority: sitemapConfig.priority,
    };
  });
}
