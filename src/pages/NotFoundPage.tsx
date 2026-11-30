import { ArrowRight } from 'lucide-react';
import { Link } from '@/lib/router';

export default function NotFoundPage() {
  return (
    <section className="flex min-h-[80vh] items-center justify-center px-5 pt-32 text-center sm:px-8">
      <div className="anim-fade-up max-w-xl">
        <p className="eyebrow">Page not found</p>
        <h1 className="mt-6 text-[48px] font-medium text-ivory sm:text-[64px]">Wrong turn.</h1>
        <p className="mt-6 text-mist">The page you are looking for has moved or never existed. Let us get you back on the road.</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/" className="btn-primary">Back to home <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/services" className="btn-ghost">View services</Link>
        </div>
      </div>
    </section>
  );
}
