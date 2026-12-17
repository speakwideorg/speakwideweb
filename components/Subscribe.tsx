'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Subscribe() {
  const [email, setEmail] = useState('');

  return (
    <section className='sw-subscribe' id='subscribe'>
      <div className='sw-subscribe-inner'>
        <div className='sw-section-label'>Get Started Today</div>
        <h2>
          Ready to <span>Break Language Barriers?</span>
        </h2>
        <p>
          Subscribe for early access and platform updates — or create your profile right now and get
          instant access to certified professional interpreters.
        </p>
        <div className='sw-subscribe-form'>
          <input
            type='email'
            className='sw-sub-input'
            placeholder='Enter your work email address'
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
          <button className='sw-btn-subscribe'>Subscribe for Updates</button>
        </div>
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
