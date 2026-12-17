const features = [
  {
    iconCls: 'sw-fi-lav',
    icon: '🔄',
    title: 'Dual-Sided Marketplace',
    desc: 'Like Uber for language services — clients and certified interpreters each have their own tools, profiles, and workflows. Automatic matching, zero agency middlemen.',
  },
  {
    iconCls: 'sw-fi-blue',
    icon: '✅',
    title: '100% Certified & Vetted',
    desc: 'Every interpreter on Speakwide passes credential verification, language proficiency assessments, and a comprehensive onboarding interview. Medical and legal certification standards enforced.',
  },
  {
    iconCls: 'sw-fi-navy',
    icon: '💰',
    title: 'Transparent Pricing',
    desc: 'Clear subscription tiers and per-session fees with no hidden costs and no lengthy onboarding contracts. See exactly what you pay before you book — always.',
  },
  {
    iconCls: 'sw-fi-green',
    icon: '📋',
    title: 'Auto Compliance Logs',
    desc: 'Post-session compliance documentation — interpreter certifications, session duration, language pair — generated automatically and stored for HIPAA and Title VI audit readiness.',
  },
  {
    iconCls: 'sw-fi-amber',
    icon: '⭐',
    title: 'Star Ratings & Reviews',
    desc: 'Rate every interpreter after each session. Build a favorites list for consistent service. Transparent reviews maintain quality across the entire marketplace.',
  },
  {
    iconCls: 'sw-fi-coral',
    icon: '📅',
    title: 'On-Demand & Scheduled',
    desc: 'Need an interpreter in the next 60 seconds or for a deposition next Thursday? Speakwide handles both with real-time booking and calendar management tools.',
  },
];

export default function WhySpeakwide() {
  return (
    <section className='sw-section sw-why' id='why'>
      <div className='sw-container'>
        <div className='sw-section-head center'>
          <div className='sw-section-label'>Why Speakwide</div>
          <h2 className='sw-section-title'>
            Built Different From <span>Day One</span>
          </h2>
          <p className='sw-section-sub'>
            Legacy agencies offer opaque pricing, slow onboarding, and no quality control. Speakwide
            was designed to solve every one of those problems.
          </p>
        </div>
        <div className='sw-features-grid'>
          {features.map(f => (
            <div key={f.title} className='sw-feat-card'>
              <div className={`sw-feat-icon ${f.iconCls}`}>{f.icon}</div>
              <div className='sw-feat-title'>{f.title}</div>
              <p className='sw-feat-desc'>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
