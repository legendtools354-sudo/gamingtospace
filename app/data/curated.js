// Editorial picks: the only game listings treated as indexable editorial
// pages. A game earns this by being selected, with an original editor's
// note, in one of the long-form guides — not merely by being in the
// directory. Every other listing stays available to readers through
// browsing and search, but is noindexed and kept out of the sitemap so
// the site's public surface is its original editorial work, not hundreds
// of short factual listings.
import { GUIDES } from './guides';

const pickBySlug = new Map();
for (const guide of GUIDES) {
  for (const pick of guide.picks || []) {
    if (!pickBySlug.has(pick.slug)) {
      pickBySlug.set(pick.slug, { guideSlug: guide.slug, guideTitle: guide.title, note: pick.note });
    }
  }
}

export const CURATED_SLUGS = new Set(pickBySlug.keys());

export function isCurated(slug) {
  return CURATED_SLUGS.has(slug);
}

export function getEditorPick(slug) {
  return pickBySlug.get(slug) || null;
}
