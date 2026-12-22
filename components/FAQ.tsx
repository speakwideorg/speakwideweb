const faqs = [
  {
    q: 'What types of businesses use Speakwide?',
    a: 'Immigration law firms, FQHCs, urgent care clinics, private practices, construction and logistics companies, HR departments, real estate professionals, and any organization serving Limited English Proficient (LEP) populations.',
  },
  {
    q: 'How are interpreters vetted?',
    a: 'Every interpreter is reviewed before being approved on the platform. Profiles list each interpreter’s languages, specialties, and credentials, and clients rate every session, so you can choose with confidence.',
  },
  {
    q: 'What languages does Speakwide support?',
    a: 'Spanish, Haitian Creole, and a growing list of other languages. Availability depends on the language and timing, so call us at 305-330-8071 about a specific need.',
  },
  {
    q: 'Does Speakwide help with language access compliance?',
    a: 'Speakwide makes it easier to provide qualified interpreters when you need them, and your dashboard keeps a record of each session. Your organization remains responsible for its own legal obligations, so review your language access plan with counsel.',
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
    a: 'Yes — on-demand bookings are available. Scheduled sessions can be booked days or weeks in advance with calendar management and automated reminders built in.',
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
