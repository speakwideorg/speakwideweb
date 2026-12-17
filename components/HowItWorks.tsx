const steps = [
  {
    num: '01',
    iconCls: 'sw-si-navy',
    icon: '🏢',
    title: 'Create Your Profile',
    desc: 'Sign up as a business or interpreter. Tell us your industry, language needs, and preferred delivery mode — VRI, OPI, or on-site.',
    showConnector: true,
  },
  {
    num: '02',
    iconCls: 'sw-si-blue',
    icon: '🔍',
    title: 'Post a Request',
    desc: 'Describe your session: language pair, specialization (legal, medical, business), date/time, and format. On-demand or scheduled — your choice.',
    showConnector: true,
  },
  {
    num: '03',
    iconCls: 'sw-si-lav',
    icon: '⚡',
    title: 'Get Matched Instantly',
    desc: 'Our platform surfaces certified interpreters matching your needs within seconds. Review profiles, star ratings, certifications, and specializations.',
    showConnector: true,
  },
  {
    num: '04',
    iconCls: 'sw-si-green',
    icon: '✅',
    title: 'Connect & Comply',
    desc: 'Start your session via video, phone, or in person. Compliance documentation and post-session feedback are auto-generated for every booking.',
    showConnector: false,
  },
];

export default function HowItWorks() {
  return (
    <section className='sw-section' id='how-it-works'>
      <div className='sw-container'>
        <div className='sw-section-head center'>
          <div className='sw-section-label'>How It Works</div>
          <h2 className='sw-section-title'>
            Book a Certified Interpreter <span>in Minutes</span>
          </h2>
          <p className='sw-section-sub'>
            Our platform automatically matches your request to the right certified interpreter — no
            phone calls, no agency middlemen, no waiting.
          </p>
        </div>
        <div className='sw-steps-grid'>
          {steps.map(s => (
            <div key={s.num} className='sw-step-card'>
              {s.showConnector && <div className='sw-step-connector' />}
              <div className='sw-step-num'>{s.num}</div>
              <div className={`sw-step-icon ${s.iconCls}`}>{s.icon}</div>
              <div className='sw-step-title'>{s.title}</div>
              <p className='sw-step-desc'>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
