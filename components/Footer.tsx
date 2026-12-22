import Image from 'next/image';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className='sw-footer'>
      <div className='sw-container'>
        <div className='sw-footer-grid'>
          <div>
            <div className='sw-footer-logo'>
              <Image
                src='/assets/images/logo-transparent.png'
                alt='Speakwide'
                width={200}
                height={37}
              />
            </div>
            <p className='sw-footer-tagline'>
              Transforming language services through technology. Professional interpreters on demand
              for legal, medical, and business needs.
            </p>
            <p className='sw-footer-contact'>
              📞 <Link href='tel:3053308071'>305-330-8071</Link>
            </p>
            <p className='sw-footer-contact'>
              🌐 <Link href='https://speakwide.com'>Speakwide.com</Link>
            </p>
            <div className='sw-socials'>
              <Link
                href='https://www.linkedin.com/company/speakwide'
                className='sw-soc-btn'
                aria-label='LinkedIn'
                target='_blank'
                rel='noopener noreferrer'
              >
                in
              </Link>
              {/* <Link href='#' className='sw-soc-btn' aria-label='X/Twitter'>
                𝕏
              </Link> */}
              <Link
                href='https://www.facebook.com/people/Speakwide/61573783984762/'
                className='sw-soc-btn'
                aria-label='Facebook'
                target='_blank'
                rel='noopener noreferrer'
              >
                f
              </Link>
              <Link
                href='https://www.instagram.com/speakwideofficial/'
                className='sw-soc-btn'
                aria-label='Instagram'
                target='_blank'
                rel='noopener noreferrer'
              >
                ig
              </Link>
            </div>
          </div>

          <div>
            <div className='sw-footer-col-title'>Platform</div>
            <ul className='sw-footer-links'>
              <li>
                <Link href='#how-it-works'>How It Works</Link>
              </li>
              <li>
                <Link href='#services'>Services</Link>
              </li>
              <li>
                <Link href='#pricing'>Pricing</Link>
              </li>
              <li>
                <Link href='#insights'>Insights</Link>
              </li>
              <li>
                <Link href='/auth/login'>Log In</Link>
              </li>
              <li>
                <Link href='/auth/sign-up/'>Create Profile</Link>
              </li>
            </ul>
          </div>

          <div>
            <div className='sw-footer-col-title'>Industries</div>
            <ul className='sw-footer-links'>
              <li>
                <Link href='#services'>Legal &amp; Immigration</Link>
              </li>
              <li>
                <Link href='#services'>Healthcare &amp; FQHC</Link>
              </li>
              <li>
                <Link href='#services'>Business &amp; HR</Link>
              </li>
              <li>
                <Link href='#services'>Construction &amp; OSHA</Link>
              </li>
              <li>
                <Link href='#services'>Government &amp; Education</Link>
              </li>
            </ul>
          </div>

          <div>
            <div className='sw-footer-col-title'>Company</div>
            <ul className='sw-footer-links'>
              <li>
                <Link href='/about/'>About Us</Link>
              </li>
              <li>
                <Link href='#faq'>FAQ</Link>
              </li>
              <li>
                <Link href='#for-interpreters'>For Interpreters</Link>
              </li>
              <li>
                <Link href='#compliance'>Compliance</Link>
              </li>
              <li>
                <Link href='#contact'>Contact Us</Link>
              </li>
              <li>
                <a href='tel:+13053308071'>Call 305-330-8071</a>
              </li>
            </ul>
          </div>
        </div>

        <div className='sw-footer-bottom'>
          <div className='sw-footer-copy'>
            © {new Date().getFullYear()} Speakwide. All rights reserved. · Speakwide.com ·
            305-330-8071
          </div>
          <div className='sw-footer-legal'>
            <Link href='/privacy/'>Privacy Policy</Link>
            <Link href='/terms/'>Terms of Service</Link>
            {/* <Link href='/hipaa/'>HIPAA Notice</Link> */}
            <Link href='/sms-consent/'>SMS Consent</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
