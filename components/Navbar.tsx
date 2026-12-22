'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import assest from '@/json/assest';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className='sw-nav'>
      <div className='sw-nav-inner'>
        <Link href='/' className='sw-nav-logo' aria-label='Speakwide home'>
          <Image src={assest.logo_img} alt='Speakwide' width={200} height={37} priority />
        </Link>

        <ul
          className='sw-nav-links'
          style={
            mobileOpen
              ? {
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'fixed',
                  top: '72px',
                  left: 0,
                  right: 0,
                  background: '#fff',
                  padding: '20px 28px',
                  gap: '16px',
                  borderBottom: '1px solid rgba(20,18,78,0.1)',
                  zIndex: 199,
                  boxShadow: '0 8px 24px rgba(20,18,78,0.12)',
                }
              : undefined
          }
        >
          <li>
            <Link href='#how-it-works'>How It Works</Link>
          </li>
          <li>
            <Link href='#services'>Services</Link>
          </li>
          <li>
            <Link href='#why'>Why Speakwide</Link>
          </li>
          <li>
            <Link href='#for-interpreters'>For Interpreters</Link>
          </li>
          <li>
            <Link href='#pricing'>Pricing</Link>
          </li>
          <li>
            <Link href='#faq'>FAQ</Link>
          </li>
          <li>
            <Link href='#insights'>Insights</Link>
          </li>
          <li>
            <Link href='#contact'>Contact</Link>
          </li>
        </ul>

        <div className='sw-nav-actions'>
          <Link href='/auth/login' className='sw-btn-outline-nav'>
            Log In
          </Link>
          <Link href='/auth/sign-up' className='sw-btn-primary-nav'>
            Create Profile
          </Link>
        </div>

        <button
          className='sw-hamburger'
          aria-label='Open menu'
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </nav>
  );
}
