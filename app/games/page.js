import Link from 'next/link';
import { GAMES, CATEGORIES, slugify } from '../data/games';
import { GameCard } from '../components/GameCard';

export const metadata = { title: 'All Games', description: 'Browse all small Android games on GamingToSpace — every title has under 50,000 downloads on Google Play.' };

export default function GamesPage() {
  return (
    <>
      <h1 style={{ fontSize: 24 }}>All Games</h1>
      <p style={{ color: '#6b7280' }}>{GAMES.length} small games, all under 50,000 downloads on Google Play, listed alphabetically.</p>
      <section className="card article">
        <p>Every game below has under 50,000 downloads on Google Play, and most have under 10,000. That is deliberate: at this size you find solo developers and small teams whose games never reach the Play Store charts, including some of the highest-rated titles in their genres. Each listing records the developer, category, install bracket and rating exactly as Google Play shows them, with a description we wrote ourselves and a download button that opens the official Google Play page — we never host APK files.</p>
        <p>Use the category filters to narrow the list, or open any game to see its verified numbers and how it compares with its peers. Listings here are deliberately short and factual; our longer editorial judgement — which games we actually recommend, and why — lives in the guides. If you are not sure how to judge a small game before installing, start with our guides: they explain how we find these games, what we reject, and the checks worth doing yourself.</p>
      </section>
      <div className="pills" style={{ justifyContent: 'flex-start', marginBottom: 12 }}>
        {CATEGORIES.map((c) => <Link key={c} className="pill" href={`/category/${slugify(c)}`}>{c}</Link>)}
      </div>
      <div className="grid">{[...GAMES].sort((a, b) => a.title.localeCompare(b.title)).map((g) => <GameCard key={g.slug} game={g} />)}</div>
    </>
  );
}
