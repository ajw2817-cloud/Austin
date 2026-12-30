import { Translate } from '@/lib/language';
import { useId, useState } from 'react';
import { Plus } from 'lucide-react';
import type { FaqItem } from '@/data/faq';

function Row({ item }: { item: FaqItem }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <Translate><div className="border-b border-champagne-300/15">
      <h3>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          className="flex w-full items-center justify-between gap-6 py-5 text-left font-label text-[18px] text-ivory transition-colors hover:text-champagne-100"
        >
          {item.q}
          <Plus className={`h-5 w-5 shrink-0 text-champagne-300 transition-transform duration-300 ${open ? 'rotate-45' : ''}`} />
        </button>
      </h3>
      <div id={id} className={`grid transition-all duration-500 ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="overflow-hidden">
          <p className="pb-6 pr-10 text-[16px] text-mist">{item.a}</p>
        </div>
      </div>
    </div></Translate>
  );
}

export default function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="border-t border-champagne-300/15">
      {items.map((item) => (
        <Row key={item.q} item={item} />
      ))}
    </div>
  );
}
