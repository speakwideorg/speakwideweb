const compItems = [
  {
    icon: '🏥',
    title: 'Healthcare (ACA Section 1557)',
    desc: 'Covered health programs must offer free, qualified interpreters to patients with limited English proficiency. Book medical interpreters by video, phone, or in person.',
    badge: 'Healthcare',
  },
  {
    icon: '⚖️',
    title: 'Title VI — Civil Rights Act',
    desc: 'Organizations that receive federal funding must take reasonable steps to give people with limited English proficiency meaningful access. Speakwide helps you provide interpreters when you need them.',
    badge: 'Federally Funded Programs',
  },
  {
    icon: '🦺',
    title: 'OSHA Safety Communication',
    desc: 'OSHA expects safety training to be presented in a language and vocabulary workers understand. Book interpreters for safety briefings, training, and onboarding in construction, manufacturing, and logistics.',
    badge: 'Workplace',
  },
  {
    icon: '🔒',
    title: 'Privacy',
    desc: "Sessions take place on Speakwide's platform, not on personal phones or consumer apps. Our Privacy Policy explains how we collect, use, and protect your information.",
    badge: 'All Industries',
  },
  {
    icon: '📜',
    title: 'Vetted Interpreters',
    desc: "Interpreters are reviewed before they're approved, and their profiles list languages, specialties, and credentials so you can choose the right fit.",
    badge: 'Platform-Wide',
  },
  {
    icon: '📋',
    title: 'Session Records',
    desc: "Each session's date, duration, language, and interpreter are recorded in your dashboard, which helps you document the language assistance you provide.",
    badge: 'All Industries',
  },
];

export default function Compliance() {
  return (
    <section className='sw-section sw-compliance' id='compliance'>
      <div className='sw-container'>
        <div className='sw-section-head center'>
          <div className='sw-section-label'>Compliance Built In</div>
          <h2 className='sw-section-title'>
            Support Your <span>Language Access Obligations</span>
          </h2>
          <p className='sw-section-sub'>
            Federal law requires many organizations to provide qualified interpreters. Speakwide
            makes them easier to request and helps you keep a record of the help you provide.
          </p>
        </div>
        <div className='sw-comp-grid'>
          {compItems.map(c => (
            <div key={c.title} className='sw-comp-card'>
              <span className='sw-comp-icon'>{c.icon}</span>
              <div className='sw-comp-title'>{c.title}</div>
              <p className='sw-comp-desc'>{c.desc}</p>
              <span className='sw-comp-badge'>{c.badge}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
