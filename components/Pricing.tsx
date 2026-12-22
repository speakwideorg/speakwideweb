import Link from 'next/link';

const plans = [
  {
    featured: false,
    name: 'Pay-As-You-Go',
    desc: 'Perfect for occasional interpretation needs with no recurring commitment required.',
    amount: '$0',
    period: '/month + per-session fees',
    features: [
      'Access to all interpreters on the platform',
      'VRI, OPI & on-site booking',
      'Session compliance documentation',
      'Star ratings & interpreter reviews',
      'No monthly minimum',
    ],
    checkCls: 'sw-pfc-blue',
    btnLabel: 'Get Started Free',
    btnCls: 'sw-btn-price-outline',
    href: '/auth/sign-up/',
    popular: false,
  },
  {
    featured: true,
    name: 'Business Subscription',
    desc: 'For clinics, law firms, and businesses with recurring interpretation needs.',
    amount: 'Custom',
    period: '/month, tiered by volume',
    features: [
      'Everything in Pay-As-You-Go',
      'Discounted per-session rates',
      'Priority interpreter matching',
      'Dedicated account support',
      'Advanced compliance reporting',
      'Interpreter favorites & booking history',
    ],
    checkCls: 'sw-pfc-lav',
    btnLabel: 'Subscribe Now',
    btnCls: 'sw-btn-price-filled',
    href: '/auth/sign-up/',
    popular: true,
  },
  {
    featured: false,
    name: 'Interpreter Pro',
    desc: "For professional interpreters ready to grow their practice on Speakwide's platform.",
    amount: 'Custom',
    period: '/month subscription',
    features: [
      'Professional profile & visibility boost',
      'Priority booking queue access',
      'Expedited weekly payouts via Stripe',
      'Earnings & performance analytics',
      'Calendar & availability management',
    ],
    checkCls: 'sw-pfc-blue',
    btnLabel: 'Join as Interpreter',
    btnCls: 'sw-btn-price-outline',
    href: '/auth/sign-up/',
    popular: false,
  },
];

export default function Pricing() {
  return (
    <section className='sw-section' id='pricing'>
      <div className='sw-container'>
        <div className='sw-section-head center'>
          <div className='sw-section-label'>Transparent Pricing</div>
          <h2 className='sw-section-title'>
            Simple Plans, <span>No Surprises</span>
          </h2>
          <p className='sw-section-sub'>
            Choose a subscription that fits your session volume, or pay per session. No hidden fees,
            no onboarding contracts — ever.
          </p>
        </div>
        <div className='sw-pricing-grid'>
          {plans.map(p => (
            <div key={p.name} className={`sw-price-card${p.featured ? ' featured' : ''}`}>
              {p.popular && <div className='sw-price-popular'>Most Popular</div>}
              <div className='sw-price-name'>{p.name}</div>
              <p className='sw-price-desc'>{p.desc}</p>
              <div className='sw-price-amount'>
                <span className='sw-price-amt'>{p.amount}</span>
                <span className='sw-price-period'> {p.period}</span>
              </div>
              <ul className='sw-price-features'>
                {p.features.map(f => (
                  <li key={f}>
                    <span className={p.checkCls}>✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link href={p.href} className={p.btnCls}>
                {p.btnLabel}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
