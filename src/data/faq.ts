export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqGroup {
  title: string;
  items: FaqItem[];
}

export const FAQ_GROUPS: FaqGroup[] = [
  {
    title: 'Booking & pricing',
    items: [
      { q: 'How does booking work?', a: 'Send a request online in a few minutes. We review your vehicle details, confirm the price and time with you, and only then is your appointment set. Nothing is charged when you send a request.' },
      { q: 'Are your prices final?', a: 'Prices shown are starting prices by vehicle size. Heavy soiling, pet hair, stains, strong odors or sand are never added automatically: when they need extra work, we send an itemized quote for your approval before any work begins.' },
      { q: 'Do you charge sales tax?', a: 'Yes. Florida sales tax in Polk County is 7% (6% state plus a 1% county surtax). Prices on our site are shown before tax, and your estimate shows the tax separately.' },
      { q: 'Do you take a deposit?', a: 'Only for larger appointments. When your total is $350 or more, we ask for a 10% deposit to hold your time. It is applied to your final total.' },
      { q: 'How do I pay?', a: 'Payment is due after the final walk-around, once you are happy with the result. We confirm the payment options with you when we confirm your appointment.' },
      { q: 'What if I need to reschedule?', a: 'Just let us know as early as you can by call or text. We are a two-person team, so early notice helps us offer your time to someone else.' },
    ],
  },
  {
    title: 'On the day',
    items: [
      { q: 'What do you need from me?', a: 'A safe, legal place to park where we can work around the whole vehicle, and access to the vehicle. We bring our own water, power and products.' },
      { q: 'Should I be home?', a: 'You do not need to stay the whole time. We ask that you are available at the start and for the final walk-around, or reachable by phone.' },
      { q: 'How should I prepare?', a: 'Please remove personal items, valuables and child seats so we can reach every area included in your detail. Let us know about any gate codes or parking instructions.' },
      { q: 'What happens if it rains?', a: 'Light rain often does not stop interior work. For exterior services, we keep an eye on the forecast and will reach out to move your appointment to the next good day at no cost.' },
      { q: 'How long does a detail take?', a: 'It depends on the package, vehicle size and condition. We give you an expected time window when we confirm your appointment.' },
    ],
  },
  {
    title: 'Services & results',
    items: [
      { q: 'Can you remove every stain and odor?', a: 'We will always try, and we tell you honestly before we start. Some stains are permanent and some odors come from sources inside the vehicle that need more than one approach.' },
      { q: 'Do you offer ceramic coating or paint correction?', a: 'Not yet. Paint correction, ceramic coating, headlight restoration, engine bay cleaning and show car packages are coming soon. We would rather take the time to master them than rush them. Join the waitlist on our Services page.' },
      { q: 'Do you work on leather?', a: 'Yes. Leather care is included in the package price of every interior detail. Suede, Alcantara and other delicate finishes get gentler products, and we confirm anything unusual with you before we start.' },
      { q: 'Where do you travel?', a: 'We serve Lakeland and the surrounding Polk County area, including Winter Haven, Auburndale, Bartow, Mulberry, Plant City and nearby communities. Enter your ZIP code when booking and we will confirm.' },
    ],
  },
  {
    title: 'Membership',
    items: [
      { q: 'How do I join the Twofold Club?', a: 'Emerald begins with your first qualifying visit once you agree to join. Nobody is enrolled automatically, and the Club is not a subscription.' },
      { q: 'How do the tiers work?', a: 'Emerald begins with your first qualifying visit. Champagne unlocks after 5 completed qualifying visits, and Black Label after 12. Higher tiers add milestone credits, enhancement savings and personalized planning. Benefits are provisional until approved by the owners.' },
      { q: 'Can I combine discounts?', a: 'No. One member saving applies per visit, and savings never apply to custom quotes, Coming Soon services or business and fleet pricing.' },
      { q: 'Can I stop Routine Care?', a: 'Yes, any time. Routine Care is paid per visit with no subscription or billing to cancel. Just tell us and we stop scheduling. Your visit history stays in your Private Garage.' },
    ],
  },
];
