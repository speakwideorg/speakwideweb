'use client';

import { submitContact, TContactKind } from '@/lib/submitContact';
import { FormEvent, useRef, useState } from 'react';

const services = ['Medical', 'Legal', 'Business', 'Workplace safety', 'Other'];

export default function ContactForm() {
  const [kind, setKind] = useState<Exclude<TContactKind, 'newsletter'>>('demo');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const startedAt = useRef(Date.now());

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) ?? '').trim();

    setStatus('sending');
    setError('');
    const failure = await submitContact({
      kind,
      name: get('name'),
      email: get('email'),
      organization: get('organization'),
      phone: get('phone'),
      service: get('service'),
      message: get('message'),
      website: get('website'),
      startedAt: startedAt.current,
    });
    if (failure) {
      setError(failure);
      setStatus('idle');
    } else {
      setStatus('sent');
    }
  }

  return (
    <section className='sw-section sw-contact' id='contact'>
      <div className='sw-container sw-contact-grid'>
        <div>
          <div className='sw-section-label'>Contact Us</div>
          <h2 className='sw-section-title'>
            Talk to <span>Our Team</span>
          </h2>
          <p className='sw-section-sub'>
            Request a demo, ask about pricing, or tell us what you need. We&apos;ll reply by email,
            usually within one business day.
          </p>
          <p className='sw-contact-alt'>
            Prefer to talk now? Call <a href='tel:+13053308071'>305-330-8071</a>.
          </p>
        </div>

        {status === 'sent' ? (
          <div className='sw-contact-card sw-contact-done' role='status'>
            <h3>Thanks, we got your message.</h3>
            <p>We&apos;ll be in touch by email soon.</p>
          </div>
        ) : (
          <form className='sw-contact-card' onSubmit={onSubmit}>
            <div className='sw-contact-tabs' role='radiogroup' aria-label='Request type'>
              {(['demo', 'contact'] as const).map(k => (
                <button
                  key={k}
                  type='button'
                  role='radio'
                  aria-checked={kind === k}
                  className={kind === k ? 'active' : ''}
                  onClick={() => setKind(k)}
                >
                  {k === 'demo' ? 'Request a demo' : 'General question'}
                </button>
              ))}
            </div>

            <label>
              Name*
              <input name='name' required maxLength={100} autoComplete='name' />
            </label>
            <label>
              Work email*
              <input name='email' type='email' required maxLength={200} autoComplete='email' />
            </label>
            <div className='sw-contact-row'>
              <label>
                Organization
                <input name='organization' maxLength={150} autoComplete='organization' />
              </label>
              <label>
                Phone
                <input name='phone' type='tel' maxLength={40} autoComplete='tel' />
              </label>
            </div>
            <label>
              Setting
              <select name='service' defaultValue=''>
                <option value=''>Choose one (optional)</option>
                {services.map(s => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label>
              How can we help?*
              <textarea name='message' required maxLength={4000} rows={4} />
            </label>
            <input
              name='website'
              tabIndex={-1}
              autoComplete='off'
              aria-hidden='true'
              className='sw-contact-hp'
            />

            {error && (
              <p className='sw-contact-error' role='alert'>
                {error} You can also call us at 305-330-8071.
              </p>
            )}
            <button type='submit' className='sw-btn-primary-nav' disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : kind === 'demo' ? 'Request a Demo' : 'Send'}
            </button>
            <p className='sw-contact-note'>
              Please don&apos;t include patient, client, or case details in this form.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
