import Link from 'next/link';

export default function Audience() {
  const bizPoints = [
    'Immigration attorneys, civil courts & legal clinics',
    'FQHCs, urgent care, private practices & telehealth',
    'Construction, logistics & manufacturing (OSHA)',
    'Real estate, HR departments & international business',
    'Transparent subscription plans — no hidden fees',
    'Compliance documentation auto-generated every session',
  ];

  const interpPoints = [
    'Automated weekly payouts via Stripe — premium tiers get expedited access',
    'Your own professional profile with ratings & reviews',
    'Calendar management & availability tools',
    'Earnings dashboard & performance analytics',
    'Immediate access to legal, medical & business clients',
    'Work VRI, OPI, or on-site — your choice',
  ];

  return (
    <section className='sw-section' id='for-interpreters'>
      <div className='sw-container'>
        <div className='sw-section-head center'>
          <div className='sw-section-label'>Who It&apos;s For</div>
          <h2 className='sw-section-title'>
            Built for <span>Both Sides</span> of the Conversation
          </h2>
        </div>
        <div className='sw-audience-cols'>
          <div className='sw-aud-card biz'>
            <span className='sw-aud-tag biz-tag'>For Businesses</span>
            <h3 className='sw-aud-title'>Find the Right Interpreter, Every Time</h3>
            <p className='sw-aud-sub'>
              Whether you&apos;re a law firm, clinic, construction company, or HR department —
              Speakwide gives you on-demand access to certified professionals who understand your
              industry&apos;s compliance requirements.
            </p>
            <ul className='sw-aud-points'>
              {bizPoints.map(p => (
                <li key={p}>
                  <span className='sw-check-biz'>✓</span> {p}
                </li>
              ))}
            </ul>
            <Link href='/auth/sign-up/?type=organization' className='sw-btn-aud-biz'>
              Start as a Business →
            </Link>
          </div>

          <div className='sw-aud-card interp'>
            <span className='sw-aud-tag int-tag'>For Interpreters</span>
            <h3 className='sw-aud-title'>Grow Your Practice on Your Schedule</h3>
            <p className='sw-aud-sub'>
              Join Speakwide&apos;s growing network of certified interpreters. Earn more with
              transparent payouts, build your professional profile, and get a consistent pipeline of
              vetted bookings.
            </p>
            <ul className='sw-aud-points'>
              {interpPoints.map(p => (
                <li key={p}>
                  <span className='sw-check-int'>✓</span> {p}
                </li>
              ))}
            </ul>
            <Link href='auth/sign-up/?type=interpreter' className='sw-btn-aud-int'>
              Join as an Interpreter →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
