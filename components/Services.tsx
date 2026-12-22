const services = [
  {
    icon: '📹',
    tagCls: 'sw-tag-vri',
    tag: 'Video Remote (VRI)',
    title: 'Video Remote Interpreting',
    desc: 'Face-to-face interpretation via secure video — ideal for telehealth appointments, virtual court hearings, and remote corporate meetings.',
  },
  {
    icon: '📞',
    tagCls: 'sw-tag-opi',
    tag: 'Over-the-Phone (OPI)',
    title: 'Over-the-Phone Interpreting',
    desc: 'Instant, on-demand phone interpretation for quick client check-ins, emergency calls, and general business interactions where speed and simplicity matter most.',
  },
  {
    icon: '🤝',
    tagCls: 'sw-tag-site',
    tag: 'On-Site',
    title: 'On-Site Interpretation',
    desc: 'In-person professional interpreters for situations requiring physical presence: medical procedures, legal depositions, immigration hearings, and high-stakes business negotiations.',
  },
  {
    icon: '⚖️',
    tagCls: 'sw-tag-legal',
    tag: 'Legal',
    title: 'Legal Interpretation',
    desc: 'Legal interpreters for immigration attorneys, public defenders, civil courts, and legal clinics. Spanish, Haitian Creole, Arabic, Mandarin, Russian, and more.',
  },
  {
    icon: '🏥',
    tagCls: 'sw-tag-med',
    tag: 'Medical',
    title: 'Medical Interpretation',
    desc: 'Medical interpreters for FQHCs, urgent care, private practices, and telehealth providers, by video, phone, or in person.',
  },
  {
    icon: '💼',
    tagCls: 'sw-tag-biz',
    tag: 'Business',
    title: 'Business & Workplace',
    desc: 'Interpreters for multilingual safety training in construction and manufacturing, HR onboarding, corporate negotiations, and international business meetings.',
  },
];

export default function Services() {
  return (
    <section className='sw-section sw-services' id='services'>
      <div className='sw-container'>
        <div className='sw-section-head'>
          <div className='sw-section-label'>What We Offer</div>
          <h2 className='sw-section-title'>
            Professional Interpretation for <span>Every Context</span>
          </h2>
          <p className='sw-section-sub'>
            From emergency medical consultations to complex legal depositions — Speakwide covers
            every industry, delivery format, and compliance requirement.
          </p>
        </div>
        <div className='sw-services-grid'>
          {services.map(s => (
            <div key={s.title} className='sw-service-card'>
              <span className='sw-svc-icon'>{s.icon}</span>
              <span className={`sw-svc-tag ${s.tagCls}`}>{s.tag}</span>
              <div className='sw-svc-title'>{s.title}</div>
              <p className='sw-svc-desc'>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
