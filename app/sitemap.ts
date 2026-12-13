import type { MetadataRoute } from 'next';

const routes = ['/', '/sota', '/system-one', '/open-small', '/method'];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `https://agi.youngjunning.com${route}`,
  }));
}
