const faqs = [
  {
    q: 'What types of businesses use Speakwide?',
    a: 'Immigration law firms, FQHCs, urgent care clinics, private practices, construction and logistics companies, HR departments, real estate professionals, and any organization serving Limited English Proficient (LEP) populations.',
  },
  {
    q: 'Are all interpreters on Speakwide certified?',
    a: 'Yes. Every interpreter passes credential verification, language proficiency assessment, and a comprehensive onboarding interview. Only certified professionals meeting medical and legal standards are approved for the platform.',
  },
  {
    q: 'What languages does Speakwide support?',
    a: '200+ languages including high-demand (Spanish, Mandarin, Arabic, Vietnamese, Russian, Haitian Creole) and underserved languages (Burmese, Somali, Pashto) — critical for rural areas and refugee-heavy regions.',
  },
  {
    q: 'How does Speakwide handle HIPAA and Title VI compliance?',
    a: 'Every session auto-generates a compliance log including interpreter certification, session duration, language pair, and confirmation. Our infrastructure meets HIPAA requirements and provides full Title VI audit documentation on demand.',
  },
  {
    q: 'What delivery modes are available?',
    a: 'Speakwide offers Video Remote Interpreting (VRI) for telehealth and virtual hearings, Over-the-Phone Interpreting (OPI) for quick on-demand sessions, and On-Site interpretation for depositions, medical procedures, and in-person meetings.',
  },
  {
    q: 'How do interpreters get paid?',
    a: 'Interpreters are paid automatically every week via Stripe. Premium interpreter subscription tiers qualify for expedited payment access. All payout tracking and earnings history are available in the interpreter dashboard.',
  },
  {
    q: 'Can I book an interpreter on short notice?',
    a: 'Yes — on-demand bookings are available with an average match time under 60 seconds. Scheduled sessions can be booked days or weeks in advance with calendar management and automated reminders built in.',
  },
  {
    q: 'Where does Speakwide currently operate?',
    a: "Speakwide's initial focus is Florida, California, Texas, and New York — the highest LEP-density states. Active outreach through ATIF, FRID, and BNI chapters in Miami and Broward counties. National expansion follows in Phase 2.",
  },
];

export default function FAQ() {
  return (
    <section className='sw-section' id='faq'>
      <div className='sw-container'>
        <div className='sw-section-head center'>
          <div className='sw-section-label'>FAQ</div>
          <h2 className='sw-section-title'>
            Common <span>Questions</span>
          </h2>
        </div>
        <div className='sw-faq-grid'>
          {faqs.map(f => (
            <div key={f.q} className='sw-faq-item'>
              <div className='sw-faq-q'>{f.q}</div>
              <p className='sw-faq-a'>{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
