'use client';

import { submitContact } from '@/lib/submitContact';
import Link from 'next/link';
import { FormEvent, useRef, useState } from 'react';

export default function Subscribe() {
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const startedAt = useRef(Date.now());

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('sending');
    setError('');
    const failure = await submitContact({
      kind: 'newsletter',
      email: email.trim(),
      website,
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
    <section className='sw-subscribe' id='subscribe'>
      <div className='sw-subscribe-inner'>
        <div className='sw-section-label'>Get Started Today</div>
        <h2>
          Ready to <span>Break Language Barriers?</span>
        </h2>
        <p>
          Subscribe for early access and platform updates — or create your profile right now and get
          instant access to professional interpreters.
        </p>
        {status === 'sent' ? (
          <p className='sw-sub-status' role='status'>
            Thanks, you&apos;re on the list.
          </p>
        ) : (
          <form className='sw-subscribe-form' onSubmit={onSubmit}>
            <input
              type='email'
              required
              className='sw-sub-input'
              placeholder='Enter your work email address'
              aria-label='Work email address'
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <input
              name='website'
              tabIndex={-1}
              autoComplete='off'
              aria-hidden='true'
              className='sw-contact-hp'
              value={website}
              onChange={e => setWebsite(e.target.value)}
            />
            <button type='submit' className='sw-btn-subscribe' disabled={status === 'sending'}>
              {status === 'sending' ? 'Subscribing…' : 'Subscribe for Updates'}
            </button>
          </form>
        )}
        {error && (
          <p className='sw-sub-status' role='alert'>
            {error}
          </p>
        )}
        <div className='sw-subscribe-note'>
          No spam. Early access, compliance resources, and platform news only.
        </div>
        <div className='sw-divider-or'>— or create your profile now —</div>
        <Link href='/auth/sign-up' className='sw-btn-create-profile'>
          Create Your Profile at Speakwide.com →
        </Link>
      </div>
    </section>
  );
}
