export default function MarketContext() {
  const stats = [
    { num: '$72.7B', label: 'Global language services (2024)', accent: true },
    { num: '$12.9B', label: 'Global interpretation segment', accent: false },
    { num: '$3.5B', label: 'U.S. interpretation market', accent: false },
    { num: '10.8%', label: 'CAGR to 2033', accent: true },
  ];

  const points = [
    {
      icon: '⚖️',
      cls: 'sw-mp-blue',
      title: 'Compliance Is Non-Negotiable',
      desc: 'Title VI, HIPAA, and OSHA require certified language access in healthcare, legal, and workplace settings — with real penalties for non-compliance.',
    },
    {
      icon: '🏢',
      cls: 'sw-mp-navy',
      title: 'SMBs Are Chronically Underserved',
      desc: 'Large agencies focus on enterprise clients. Law firms, clinics, and contractors have recurring needs but lack affordable, certified access — until now.',
    },
    {
      icon: '📱',
      cls: 'sw-mp-lav',
      title: 'Remote-First Demand Is Accelerating',
      desc: "Telehealth and virtual courts drove a permanent shift to VRI and OPI — both core to Speakwide's platform and growing at 10.8% CAGR through 2033.",
    },
  ];

  return (
    <section className='sw-section sw-market'>
      <div className='sw-container'>
        <div className='sw-market-grid'>
          <div>
            <div className='sw-section-label'>The Opportunity</div>
            <h2 className='sw-section-title'>
              A $9.3 Billion Market <span>Underserved</span> by Legacy Providers
            </h2>
            <p className='sw-section-sub' style={{ marginBottom: 28 }}>
              Over 68 million people in the U.S. speak a language other than English at home.
              Federal laws mandate certified language access — yet small and midsize businesses are
              left without affordable, reliable options. Speakwide fills that gap.
            </p>
            <div className='sw-market-points'>
              {points.map(p => (
                <div key={p.title} className='sw-market-point'>
                  <div className={`sw-mp-icon ${p.cls}`}>{p.icon}</div>
                  <div>
                    <div className='sw-mp-title'>{p.title}</div>
                    <div className='sw-mp-desc'>{p.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className='sw-market-stat-grid'>
            {stats.map(s => (
              <div key={s.label} className={`sw-mstat${s.accent ? ' accent' : ''}`}>
                <div className='sw-mstat-num'>{s.num}</div>
                <div className='sw-mstat-label'>{s.label}</div>
              </div>
            ))}
            <div className='sw-mstat' style={{ gridColumn: '1 / -1' }}>
              <div className='sw-mstat-num'>68M+</div>
              <div className='sw-mstat-label'>
                U.S. residents speaking a non-English language at home (U.S. Census)
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
