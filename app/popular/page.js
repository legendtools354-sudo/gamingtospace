import { GAMES } from '../data/games';
import { GameCard } from '../components/GameCard';

export const metadata = { title: 'Popular Games', description: 'The most highly rated small Android games on GamingToSpace, all under 50,000 downloads.' };

export default function PopularPage() {
  const bracketRank = { '500+': 0, '1,000+': 1, '5,000+': 2, '10,000+': 3 };
  const popular = [...GAMES]
    .filter((g) => g.rating)
    .sort((a, b) => b.rating - a.rating || (bracketRank[b.installs] || 0) - (a.installs ? bracketRank[a.installs] || 0 : 0))
    .slice(0, 48);
  return (
    <>
      <h1 style={{ fontSize: 24 }}>Popular Games</h1>
      <p style={{ color: '#6b7280' }}>The 48 highest-rated small games in the directory, all under 50,000 downloads. A perfect score at 1,000+ installs rests on far fewer reviews than the same score at 10,000+, so read the install bracket next to every rating.</p>
      <section className="card article">
        <p>&quot;Popular&quot; here means something specific: these are the highest-rated games in our directory, and every one of them still has under 50,000 downloads on Google Play. A small game holding a 4.8 or 5.0 rating from its first few thousand players is a different signal from a chart-topper with millions of installs — it usually means a focused game that does one thing very well for the people who found it.</p>
        <p>Ratings alone do not tell the whole story, so each game page also shows its install bracket, category average and how it ranks against similar titles we list. Treat this page as a shortlist, then read the individual page before installing.</p>
      </section>
      <div className="grid">{popular.map((g) => <GameCard key={g.slug} game={g} />)}</div>
    </>
  );
}
