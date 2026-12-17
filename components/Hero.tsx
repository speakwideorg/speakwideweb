import Link from 'next/link';

export default function Hero() {
  return (
    <section className='sw-hero'>
      <div className='sw-hero-inner'>
        <div>
          <div className='sw-hero-badge'>
            <div className='sw-hero-badge-dot' />
            On-Demand Interpreter Marketplace
          </div>
          <h1>
            Transforming Language
            <br />
            Services <span className='lav'>Through</span>
            <br />
            <span className='blu'>Technology</span>
          </h1>
          <p className='sw-hero-sub'>
            Speakwide connects businesses with certified, vetted professional interpreters —
            instantly. Legal, medical, and corporate interpretation via video, phone, or on-site.
            HIPAA compliant. Transparently priced. Always on demand.
          </p>
          <div className='sw-hero-cta'>
            <Link href='/auth/sign-up/' className='sw-btn-hero'>
              Get Started Free
            </Link>
            <Link href='#how-it-works' className='sw-btn-hero-ghost'>
              See How It Works
            </Link>
          </div>
          <div className='sw-hero-stats'>
            <div>
              <div className='sw-stat-num'>200+</div>
              <div className='sw-stat-label'>Languages supported</div>
            </div>
            <div>
              <div className='sw-stat-num'>100%</div>
              <div className='sw-stat-label'>Certified interpreters</div>
            </div>
            <div>
              <div className='sw-stat-num'>$9.3B</div>
              <div className='sw-stat-label'>U.S. TAM we serve</div>
            </div>
            <div>
              <div className='sw-stat-num'>&lt;60s</div>
              <div className='sw-stat-label'>Avg. match time</div>
            </div>
          </div>
        </div>

        <div className='sw-hero-visual'>
          <div className='sw-float-badge top'>
            <span style={{ fontSize: 16 }}>✅</span>
            HIPAA &amp; Title VI Compliant
          </div>
          <div className='sw-hero-card'>
            <div className='sw-hc-top'>
              <div>
                <div className='sw-hc-title-row'>Available Interpreters</div>
                <div className='sw-hc-sub'>Matched to your request</div>
              </div>
              <div className='sw-hc-live'>
                <div className='sw-hc-live-dot' />
                Live
              </div>
            </div>
            <div className='sw-interp-list'>
              {[
                {
                  initials: 'MR',
                  cls: 'sw-av1',
                  name: 'Maria Rodriguez',
                  langs: 'Spanish · English · Portuguese',
                  typeCls: 'sw-type-legal',
                  type: 'Legal',
                  rate: '$65/hr',
                },
                {
                  initials: 'JC',
                  cls: 'sw-av2',
                  name: 'James Chen',
                  langs: 'Mandarin · Cantonese · English',
                  typeCls: 'sw-type-med',
                  type: 'Medical',
                  rate: '$72/hr',
                },
                {
                  initials: 'AF',
                  cls: 'sw-av3',
                  name: 'Amina Farah',
                  langs: 'Arabic · Somali · French',
                  typeCls: 'sw-type-biz',
                  type: 'Business',
                  rate: '$68/hr',
                },
              ].map(i => (
                <div key={i.name} className='sw-interp-row'>
                  <div className={`sw-interp-avatar ${i.cls}`}>{i.initials}</div>
                  <div className='sw-interp-info'>
                    <div className='sw-interp-name'>{i.name}</div>
                    <div className='sw-interp-langs'>{i.langs}</div>
                  </div>
                  <div className='sw-interp-right'>
                    <div className={`sw-interp-type ${i.typeCls}`}>{i.type}</div>
                    <div className='sw-interp-rate'>{i.rate}</div>
                  </div>
                </div>
              ))}
            </div>
            <button className='sw-hc-cta'>Book an Interpreter Now</button>
          </div>
          <div className='sw-float-badge bot'>
            <span style={{ fontSize: 16 }}>⚡</span>
            Avg. match time under 60 seconds
          </div>
        </div>
      </div>
    </section>
  );
}
