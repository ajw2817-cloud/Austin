import { useState } from 'react';
import { Search } from 'lucide-react';
import { FAQ_GROUPS } from '@/data/faq';
import PageHero from '@/components/ui/PageHero';
import FaqList from '@/components/ui/FaqList';
import FinalCta from '@/components/ui/FinalCta';
import { Reveal } from '@/components/ui/Reveal';

export default function FaqPage() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const groups = FAQ_GROUPS.map((g) => ({
    ...g,
    items: q ? g.items.filter((i) => `${i.q} ${i.a}`.toLowerCase().includes(q)) : g.items,
  })).filter((g) => g.items.length > 0);

  return (
    <>
      <PageHero eyebrow="Questions & answers" title="Everything you need to know">
        <label className="relative mx-auto block max-w-lg">
          <span className="sr-only">Search questions</span>
          <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-champagne-300" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search, e.g. rain, deposit, pets"
            className="field !rounded-full !pl-14"
          />
        </label>
      </PageHero>
      <section className="px-5 pb-16 sm:px-8">
        <div className="mx-auto max-w-3xl space-y-14">
          {groups.map((g) => (
            <Reveal key={g.title}>
              <h2 className="eyebrow mb-4">{g.title}</h2>
              <FaqList items={g.items} />
            </Reveal>
          ))}
          {groups.length === 0 && (
            <p className="text-center text-mist">No questions match that search. Call or text us and we will answer it personally.</p>
          )}
        </div>
      </section>
      <FinalCta title="Still have a question?" text="Call or text us any day between 7 AM and 7 PM. You will always reach one of the owners." />
    </>
  );
}
