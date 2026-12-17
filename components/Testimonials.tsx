const testimonials = [
  {
    quote:
      '"We needed a certified Spanish interpreter for an immigration hearing with 24 hours notice. Speakwide matched us in under a minute — and the compliance documentation was ready automatically. Absolutely game-changing for our firm."',
    initials: 'RC',
    avCls: 'sw-ta1',
    name: 'Roberto Castillo',
    role: 'Immigration Attorney, Miami FL',
  },
  {
    quote:
      '"As an FQHC, we see LEP patients every single day. Speakwide gave us HIPAA-compliant video interpreting that our staff can actually use. We went from scrambling to having certified interpreters available in minutes."',
    initials: 'DN',
    avCls: 'sw-ta2',
    name: 'Dr. Diane Nguyen',
    role: 'Medical Director, Broward County FQHC',
  },
  {
    quote:
      '"I\'ve been freelancing for 8 years. Speakwide gives me a consistent pipeline of quality bookings, transparent weekly payouts, and a professional profile clients trust. I wish this platform existed years ago."',
    initials: 'YM',
    avCls: 'sw-ta3',
    name: 'Yara Mansouri',
    role: 'Certified Arabic Interpreter, Orlando FL',
  },
];

export default function Testimonials() {
  return (
    <section className='sw-section sw-testi'>
      <div className='sw-container'>
        <div className='sw-section-head center'>
          <div className='sw-section-label'>What People Are Saying</div>
          <h2 className='sw-section-title'>
            Trusted by <span>Businesses &amp; Interpreters</span>
          </h2>
        </div>
        <div className='sw-testi-grid'>
          {testimonials.map(t => (
            <div key={t.name} className='sw-testi-card'>
              <div className='sw-stars'>★★★★★</div>
              <p className='sw-testi-quote'>{t.quote}</p>
              <div className='sw-testi-author'>
                <div className={`sw-testi-av ${t.avCls}`}>{t.initials}</div>
                <div>
                  <div className='sw-testi-name'>{t.name}</div>
                  <div className='sw-testi-role'>{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
