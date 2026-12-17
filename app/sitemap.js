import { GAMES, CATEGORIES, slugify } from './data/games';
import { GUIDES } from './data/guides';
import { CURATED_SLUGS } from './data/curated';
import { getCategoryEditorial } from './data/editorial';
import { siteUrl } from './components/site';

export const dynamic = 'force-static';

// The sitemap lists the site's editorial surface, with real last-modified
// dates (a guide's update date, a listing's checked date) — not "today"
// stamped on every URL at each deploy, and not hundreds of short listings.
// Non-pick game pages and categories without hand-written editorial are
// noindexed and deliberately absent here.
export default function sitemap() {
  const base = siteUrl();
  const latestChecked = GAMES.reduce((max, g) => (g.checked > max ? g.checked : max), '2026-10-24');
  const urls = [
    { url: `${base}/`, lastModified: latestChecked, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${base}/guides`, lastModified: latestChecked, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/games`, lastModified: latestChecked, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/popular`, lastModified: latestChecked, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/about`, lastModified: '2026-12-17', changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/contact`, lastModified: '2026-12-17', changeFrequency: 'monthly', priority: 0.4 },
    { url: `${base}/privacy-policy`, lastModified: '2026-12-10', changeFrequency: 'monthly', priority: 0.3 },
    { url: `${base}/terms`, lastModified: '2026-10-24', changeFrequency: 'monthly', priority: 0.3 },
    { url: `${base}/dmca`, lastModified: '2026-12-17', changeFrequency: 'monthly', priority: 0.3 },
    { url: `${base}/disclaimer`, lastModified: '2026-10-24', changeFrequency: 'monthly', priority: 0.3 },
  ];
  for (const c of CATEGORIES) {
    if (!getCategoryEditorial(c)) continue;
    const catLatest = GAMES.filter((g) => g.category === c)
      .reduce((max, g) => (g.checked > max ? g.checked : max), '2026-10-24');
    urls.push({ url: `${base}/category/${slugify(c)}`, lastModified: catLatest, changeFrequency: 'weekly', priority: 0.8 });
  }
  for (const guide of GUIDES) {
    urls.push({
      url: `${base}/guides/${guide.slug}`,
      lastModified: guide.updated || '2026-12-10',
      changeFrequency: 'monthly',
      priority: 0.9,
    });
  }
  for (const g of GAMES) {
    if (!CURATED_SLUGS.has(g.slug)) continue;
    urls.push({ url: `${base}/game/${g.slug}`, lastModified: g.checked, changeFrequency: 'monthly', priority: 0.7 });
  }
  return urls;
}
