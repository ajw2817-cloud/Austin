import { ArrowRight, MapPin } from 'lucide-react';
import { Link } from '@/lib/router';
import { SERVICE_TOWNS } from '@/data/serviceArea';
import { FAQ_GROUPS } from '@/data/faq';
import FaqList from '@/components/ui/FaqList';
import { Reveal } from '@/components/ui/Reveal';

const TOP_QUESTIONS = [FAQ_GROUPS[0].items[0], FAQ_GROUPS[0].items[1], FAQ_GROUPS[1].items[0], FAQ_GROUPS[1].items[3], FAQ_GROUPS[2].items[1]];

export default function StoryAreaFaq() {
  return (
    <section className="px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto grid max-w-site gap-16 lg:grid-cols-2">
        <div>
          <Reveal className="surface overflow-hidden">
            <img src="/scenes/lakeland-driveway.jpg" alt="A detailed vehicle in a Lakeland driveway" loading="lazy" className="aspect-[16/10] w-full object-cover" />
            <div className="p-8">
              <p className="eyebrow">Our story</p>
              <h2 className="mt-4 text-[32px] font-medium text-ivory">Two owners. Every vehicle.</h2>
              <p className="mt-4 text-mist">
                TWOFOLD started with a simple idea: two people who care about the details will always catch more than one. We built
                our business around that, so every vehicle gets both of us from start to finish.
              </p>
              <Link to="/our-story" className="mt-6 inline-flex items-center gap-2 font-label text-champagne-200 hover:text-ivory">
                Read our story <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={100} className="mt-6 surface p-8">
            <p className="eyebrow flex items-center gap-2"><MapPin className="h-4 w-4" /> Service area</p>
            <p className="mt-4 text-mist">We come to homes and workplaces across Lakeland and Polk County.</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {SERVICE_TOWNS.map((t) => (
                <li key={t} className="rounded-full border border-champagne-300/20 px-3 py-1.5 text-[14px] text-ivory">{t}</li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Reveal delay={150}>
          <p className="eyebrow">Good to know</p>
          <h2 className="mt-4 text-[34px] font-medium text-ivory sm:text-[40px]">Common questions</h2>
          <div className="mt-8">
            <FaqList items={TOP_QUESTIONS} />
          </div>
          <Link to="/faq" className="btn-ghost mt-8">See all questions <ArrowRight className="h-4 w-4" /></Link>
        </Reveal>
      </div>
    </section>
  );
}
