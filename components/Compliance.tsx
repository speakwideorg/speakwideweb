const compItems = [
  {
    icon: '🏥',
    title: 'HIPAA Compliance',
    desc: "Healthcare organizations must provide qualified interpreters under Title VI and HIPAA. Speakwide's infrastructure is built to meet both, with session logs available for audit at any time.",
    badge: 'Healthcare',
  },
  {
    icon: '⚖️',
    title: 'Title VI — Civil Rights Act',
    desc: 'Federal law requires language access for LEP individuals in any federally funded program. Speakwide ensures your organization stays compliant with certified, documented interpretation on every session.',
    badge: 'Legal · Healthcare',
  },
  {
    icon: '🦺',
    title: 'OSHA Safety Communication',
    desc: 'OSHA mandates safety training in the language employees understand. Speakwide provides multilingual safety interpreters for construction, manufacturing, and logistics operations.',
    badge: 'Workplace',
  },
  {
    icon: '🔒',
    title: 'GDPR & CCPA Protection',
    desc: 'All user data is protected under GDPR and CCPA frameworks with advanced security measures, encrypted communication channels, and clear data retention policies.',
    badge: 'All Industries',
  },
  {
    icon: '📜',
    title: 'Interpreter Certification Standards',
    desc: 'All interpreters are vetted for credentials, language proficiency, and professional conduct before listing on the platform. Certification documents are stored and accessible on demand.',
    badge: 'Platform-Wide',
  },
  {
    icon: '📋',
    title: 'Audit-Ready Documentation',
    desc: 'Every session generates a compliance log including interpreter certification, session duration, language pair, and client confirmation — ready for regulatory review at any time.',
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
            Meet Every <span>Regulatory Requirement</span>
          </h2>
          <p className='sw-section-sub'>
            Speakwide is designed from the ground up for regulated industries. Every session is
            logged. Every interpreter is verified. Every document is audit-ready.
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
