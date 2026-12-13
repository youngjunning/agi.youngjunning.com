import type { MetadataRoute } from 'next';

const routes = ['/', '/models', '/models/catalog', '/agents', '/evaluation', '/infrastructure', '/updates', '/sota', '/system-one', '/open-small', '/method'];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `https://agi.youngjunning.com${route}`,
  }));
}
