import { PHONE_DISPLAY } from '@/data/catalog';
import PageHero from '@/components/ui/PageHero';

export type LegalDoc = 'privacy' | 'terms';

const UPDATED = 'November 2026';

const DOCS: Record<LegalDoc, { eyebrow: string; title: string; sections: { h: string; p: string[] }[] }> = {
  privacy: {
    eyebrow: 'Privacy',
    title: 'Privacy Policy',
    sections: [
      { h: 'What we collect', p: ['When you request a detail we collect your name, phone number, optional email, service address, vehicle details, preferred date and any notes you share. If you text or call us, we keep that conversation so we can serve you.'] },
      { h: 'How we use it', p: ['We use your information only to quote, schedule, perform and follow up on your detail, including appointment reminders and, after a completed visit, an optional request to review us. We never sell or rent your information.', 'Private feedback sent through our website is read only by the two owners and is never published. Reviews are always voluntary, and we never offer discounts, credits or rewards in exchange for them.'] },
      { h: 'Who can see it', p: ['Only the two owners of TWOFOLD Precision Auto Detailing LLC can view your request. Our booking records are stored with a secure, access-controlled database provider.'] },
      { h: 'Text messages', p: ['We text you about your appointment from our business number. Reply STOP at any time and we will stop sending non-essential messages.'] },
      { h: 'Your choices', p: [`To see, correct or delete the information we hold about you, call or text ${PHONE_DISPLAY}. We respond within a few days.`] },
      { h: 'Photos', p: ['We may photograph your vehicle before and after a detail for quality and records. We never share photos showing your plate, home or personal items publicly without your permission.'] },
    ],
  },
  terms: {
    eyebrow: 'Terms',
    title: 'Terms of Service',
    sections: [
      { h: 'Requests and pricing', p: ['Online prices are estimates for a sedan or coupe before Florida sales tax (7% in Polk County). Your final price is confirmed by us before your appointment. Vehicles in heavier condition than described may need an updated quote, which we agree with you before starting.'] },
      { h: 'Deposits', p: ['Appointments totaling $350 or more require a 10% deposit to reserve your time. The deposit is applied to your final balance.'] },
      { h: 'Rescheduling and cancellations', p: ['Please give us at least 24 hours notice to reschedule or cancel. Late cancellations or no-shows may forfeit the deposit. Weather that makes outdoor work unsafe is rescheduled at no cost.'] },
      { h: 'On the day', p: ['Please remove personal belongings and child seats and have your keys ready. We need safe, legal access to the vehicle. We bring our own water and power.'] },
      { h: 'Results', p: ['We work to the same standard on every vehicle, but some stains, odors, scratches and wear are permanent. We tell you honestly before we begin. If something is not right, tell us within 48 hours so we can review it with you.'] },
      { h: 'Routine Care and Club', p: ['Routine Care is paid per completed visit. There is no subscription, no autopay and no enrollment without your agreement, and you can stop at any time. Club credits expire 90 days after they are issued, have no cash value and never stack with each other or other offers. Club benefits and member rates are provisional until approved by the owners.'] },
      { h: 'Referrals', p: ['Referral credits are $20 for the referring customer after the new customer completes a first full detail, and $20 off that first full detail for the new customer. One credit per new customer, with no cash value.'] },
    ],
  },
};

export default function LegalPage({ doc }: { doc: LegalDoc }) {
  const d = DOCS[doc];
  return (
    <>
      <PageHero eyebrow={d.eyebrow} title={d.title} intro={`Last updated ${UPDATED}. Written in plain language by TWOFOLD Precision Auto Detailing LLC, Lakeland, Florida.`} />
      <section className="px-5 pb-28 sm:px-8">
        <div className="surface mx-auto max-w-3xl divide-y divide-champagne-300/10 p-2 sm:p-4">
          {d.sections.map((s) => (
            <div key={s.h} className="p-6">
              <h2 className="font-label text-[19px] text-ivory">{s.h}</h2>
              {s.p.map((p) => <p key={p} className="mt-3 text-[16px] text-mist">{p}</p>)}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
