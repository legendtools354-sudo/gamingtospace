import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { GAMES, getGame, slugify } from '../../data/games';
import { getEditorPick, isCurated } from '../../data/curated';
import { GameCard } from '../../components/GameCard';
import { siteUrl } from '../../components/site';

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }) {
  const game = getGame(params.slug);
  if (!game) return {};
  const curated = isCurated(game.slug);
  return {
    title: `${game.title} — ${game.category} Game by ${game.developer}`,
    description: game.summary,
    alternates: { canonical: `/game/${game.slug}` },
    // Short factual listings are for readers browsing the directory, not
    // indexable editorial pages. Only guide-selected picks (with an
    // original editor's note) are indexed and in the sitemap.
    robots: curated ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title: `${game.title} | GamingToSpace`,
      description: game.summary,
      images: game.icon ? [game.icon] : [],
    },
  };
}

// Real paragraphs only: the old third paragraph was an identical template on
// every game ("On Google Play it sits in the ...") and is dropped. The
// templated "why we listed it", FAQ and category-excerpt blocks that used to
// pad every listing to look longer have also been removed — repeated filler
// is exactly what makes a directory read as auto-generated. What remains is
// the game's own description, its verified numbers, a real comparison
// against its category, and (for guide picks) the editor's original note.
function realParagraphs(game) {
  return game.description
    .split('\n\n')
    .map((p) => p.trim())
    .filter((p) => p && !p.startsWith('On Google Play it sits in the'));
}

function categoryStats(game) {
  const inCat = GAMES.filter((g) => g.category === game.category);
  const rated = inCat.filter((g) => g.rating).sort((a, b) => b.rating - a.rating);
  const avg = rated.length ? rated.reduce((s, g) => s + g.rating, 0) / rated.length : null;
  const rank = game.rating ? rated.findIndex((g) => g.slug === game.slug) + 1 : null;
  const sameBracket = GAMES.filter((g) => g.installs === game.installs).length;
  return { count: inCat.length, ratedCount: rated.length, avg, rank, sameBracket };
}

function fmt(n) {
  return n == null ? null : (Math.round(n * 100) / 100).toString();
}

function compareText(game, stats) {
  const parts = [];
  if (game.rating && stats.rank) {
    parts.push(
      `By Google Play rating, ${game.title} ranks #${stats.rank} of the ${stats.ratedCount} rated ${game.category.toLowerCase()} games currently listed on GamingToSpace${stats.avg ? `, against a category average of ${fmt(stats.avg)}` : ''}.`
    );
  } else {
    parts.push(
      `${game.title} cannot be ranked by rating yet because Google Play does not show a public rating for it. Of the ${stats.count} ${game.category.toLowerCase()} games we list, ${stats.ratedCount} currently show a rating${stats.avg ? `, averaging ${fmt(stats.avg)}` : ''}.`
    );
  }
  parts.push(
    `Its ${game.installs} installs bracket is one it shares with ${stats.sameBracket} of the ${GAMES.length} games in our whole directory — every one of them under the 50,000-download ceiling this site is built around.`
  );
  return parts.join(' ');
}

export default function GamePage({ params }) {
  const game = getGame(params.slug);
  if (!game) notFound();
  const pick = getEditorPick(game.slug);
  const stats = categoryStats(game);
  // Related games: guide picks in the same category first, then the
  // highest-rated peers — not simply the first four in the data file.
  const related = GAMES.filter((g) => g.category === game.category && g.slug !== game.slug)
    .sort((a, b) => {
      const pickDiff = Number(isCurated(b.slug)) - Number(isCurated(a.slug));
      if (pickDiff) return pickDiff;
      return (b.rating || 0) - (a.rating || 0);
    })
    .slice(0, 4);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MobileApplication',
    name: game.title,
    applicationCategory: 'GameApplication',
    operatingSystem: 'Android',
    author: { '@type': 'Organization', name: game.developer },
    // No aggregateRating: we record Google Play's rating figure, not a
    // review count of our own, and inventing ratingCount would be false
    // structured data.
    url: `${siteUrl()}/game/${game.slug}`,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="breadcrumb">
        <Link href="/">Home</Link> › <Link href={`/category/${slugify(game.category)}`}>{game.category}</Link> › {game.title}
      </nav>
      <section className="card detail">
        <div className="detail-head">
          {game.icon ? <Image src={game.icon} alt={`${game.title} icon`} width={88} height={88} priority /> : <span className="icon-fallback">{game.title.charAt(0)}</span>}
          <div>
            <h1>{game.title}</h1>
            <p style={{ color: '#6b7280', margin: '4px 0' }}>by {game.developer}</p>
            <span className="cat">{game.category}</span>
            <p style={{ margin: '6px 0' }}>{game.rating ? `★ ${game.rating} on Google Play` : 'No public rating yet on Google Play'} • {game.installs} installs</p>
            <a className="btn" href={game.playUrl} target="_blank" rel="noopener noreferrer">Get it on Google Play</a>{' '}
            <a className="btn-outline" href={game.playUrl} target="_blank" rel="noopener noreferrer">View on Play Store ↗</a>
          </div>
        </div>
        <div className="stats">
          <div className="stat"><span>Developer</span><b>{game.developer}</b></div>
          <div className="stat"><span>Installs on Google Play</span><b>{game.installs}</b></div>
          <div className="stat"><span>Rating</span><b>{game.rating ? `${game.rating} ★` : 'Not rated yet'}</b></div>
          <div className="stat"><span>Category</span><b>{game.category}</b></div>
          <div className="stat"><span>Listing checked</span><b>{game.checked}</b></div>
        </div>
        <article className="article">
          <h2>About {game.title}</h2>
          {realParagraphs(game).map((p, i) => <p key={i}>{p}</p>)}

          {pick && (
            <div className="fit-box">
              <p><strong>Editor&apos;s pick.</strong> {pick.note}</p>
              <p>
                Selected in our guide <Link href={`/guides/${pick.guideSlug}`}>{pick.guideTitle}</Link>, where it is compared with the other picks in its genre.
              </p>
            </div>
          )}

          <h2>How {game.title} compares</h2>
          <p>{compareText(game, stats)}</p>
          <div className="stats compare-stats">
            <div className="stat"><span>{game.category} games listed here</span><b>{stats.count}</b></div>
            <div className="stat"><span>Category average rating</span><b>{stats.avg ? `${fmt(stats.avg)} ★` : '—'}</b></div>
            <div className="stat"><span>This game&apos;s rating rank in category</span><b>{stats.rank ? `#${stats.rank} of ${stats.ratedCount} rated` : 'Not rated yet'}</b></div>
            <div className="stat"><span>Games site-wide in the {game.installs} bracket</span><b>{stats.sameBracket} of {GAMES.length}</b></div>
          </div>
          <p>
            New to {game.category.toLowerCase()} games, or deciding whether this one is worth installing? Read our{' '}
            <Link href={`/category/${slugify(game.category)}`}>{game.category} category guide</Link> and{' '}
            <Link href="/guides/how-to-check-a-small-game-before-installing">the five-minute check we run before installing any small game</Link>.
          </p>
        </article>
        <p><a className="btn" href={game.playUrl} target="_blank" rel="noopener noreferrer">Download {game.title} on Google Play</a></p>
        <p style={{ fontSize: 13, color: '#6b7280' }}>
          GamingToSpace does not host this game and does not claim to have played every listing: the description above is written by us from the
          verified facts of its Google Play listing (checked {game.checked}), and the download button opens the developer&apos;s official page,
          where Google handles the install, updates and payments. The game icon is the developer&apos;s, shown only to identify the listing.
        </p>
      </section>
      {related.length > 0 && (
        <section className="card">
          <h2>More {game.category.toLowerCase()} games we list</h2>
          <div className="grid">{related.map((g) => <GameCard key={g.slug} game={g} />)}</div>
        </section>
      )}
    </>
  );
}
