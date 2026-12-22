import Link from 'next/link';
import Image from 'next/image';

export default function AppDownload() {
  return (
    <section className='sw-section sw-app-section' id='app-download'>
      <div className='sw-container'>
        <div className='sw-app-inner'>
          <div className='sw-app-content'>
            <div className='sw-section-label'>Available on All Platforms</div>
            <h2 className='sw-section-title'>
              Speakwide in Your <span>Pocket</span>
            </h2>
            <p className='sw-section-sub'>
              Access certified interpreters from anywhere — your desktop, phone, or tablet.
              Speakwide is available on iOS, Android, and web so you&apos;re never without language
              support when it matters most.
            </p>

            <div className='sw-app-badges'>
              {/* Apple App Store */}
              <Link
                href='https://apps.apple.com/us/app/speakwide-client/id6756369423'
                className='sw-store-badge'
                target='_blank'
                rel='noopener'
                aria-label='Download on the App Store'
              >
                <div className='sw-badge-icon'>
                  <svg width='28' height='28' viewBox='0 0 24 24'>
                    <path d='M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z' />
                  </svg>
                </div>
                <div className='sw-badge-text'>
                  <span className='sw-badge-sub'>Download on the</span>
                  <span className='sw-badge-main'>App Store</span>
                </div>
              </Link>

              {/* Google Play */}
              <Link
                href='https://play.google.com/store/apps/details?id=com.speakwideuser'
                className='sw-store-badge'
                target='_blank'
                rel='noopener'
                aria-label='Get it on Google Play'
              >
                <div className='sw-badge-icon'>
                  <svg width='28' height='28' viewBox='0 0 24 24'>
                    <path d='M3.18 23.76c.3.17.64.24.99.2L15.31 12 11.47 8.16 3.18 23.76zm17.14-10.88L17.5 11.3l-3.31 3.3 3.31 3.31 2.85-1.58c.81-.45.81-1.8-.03-2.25zM3.01.31A1.17 1.17 0 0 0 2.76 1v22c0 .26.07.5.2.71l.1.09 12.34-12.3v-.3L3.11.22l-.1.09zm9.16 9.5l-9.17-9.1 12.19 6.78-3.02 2.32z' />
                  </svg>
                </div>
                <div className='sw-badge-text'>
                  <span className='sw-badge-sub'>Get it on</span>
                  <span className='sw-badge-main'>Google Play</span>
                </div>
              </Link>

              {/* Web App */}
              <Link
                href='https://speakwide.com'
                className='sw-store-badge web-badge'
                target='_blank'
                rel='noopener'
                aria-label='Use on Web'
              >
                <div className='sw-badge-icon'>
                  <svg width='28' height='28' viewBox='0 0 24 24'>
                    <path d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z' />
                  </svg>
                </div>
                <div className='sw-badge-text'>
                  <span className='sw-badge-sub'>Use on</span>
                  <span className='sw-badge-main'>Web Browser</span>
                </div>
              </Link>
            </div>

            <div className='sw-platform-note'>
              Available on iPhone, iPad, Android phones &amp; tablets, and any web browser — no
              download required for web access.
            </div>
          </div>

          <div className='sw-app-qr-wrap'>
            <div className='sw-qr-card'>
              <div className='sw-qr-label-top'>Scan to Visit</div>
              <Link href='https://speakwide.com/about' target='_blank' rel='noopener'>
                <Image
                  src='/assets/images/Speakwide_QR_code.png'
                  alt='Scan QR code to visit Speakwide.com/about'
                  width={160}
                  height={160}
                  className='sw-qr-img'
                />
              </Link>
              <div className='sw-qr-url'>speakwide.com/about</div>
              <div className='sw-qr-sublabel'>Points to the Speakwide landing page</div>
            </div>

            <div className='sw-qr-platform-icons'>
              <div className='sw-plat-icon' title='iOS'>
                <svg width='22' height='22' viewBox='0 0 24 24' fill='#14124E'>
                  <path d='M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z' />
                </svg>
                <span>iOS</span>
              </div>
              <div className='sw-plat-icon' title='Android'>
                <svg width='22' height='22' viewBox='0 0 24 24' fill='#14124E'>
                  <path d='M6 18c0 .55.45 1 1 1h1v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h2v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h1c.55 0 1-.45 1-1V8H6v10zM3.5 8C2.67 8 2 8.67 2 9.5v7c0 .83.67 1.5 1.5 1.5S5 17.33 5 16.5v-7C5 8.67 4.33 8 3.5 8zm17 0c-.83 0-1.5.67-1.5 1.5v7c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-7c0-.83-.67-1.5-1.5-1.5zm-4.97-5.84l1.3-1.3c.2-.2.2-.51 0-.71-.2-.2-.51-.2-.71 0l-1.48 1.48C14.15 1.23 13.1 1 12 1c-1.1 0-2.15.23-3.12.63L7.4.15c-.2-.2-.51-.2-.71 0-.2.2-.2.51 0 .71l1.3 1.3C6.14 3.28 5 5.02 5 7h14c0-1.98-1.14-3.72-2.97-4.84zM10 5H9V4h1v1zm5 0h-1V4h1v1z' />
                </svg>
                <span>Android</span>
              </div>
              <div className='sw-plat-icon' title='Web'>
                <svg width='22' height='22' viewBox='0 0 24 24' fill='#14124E'>
                  <path d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z' />
                </svg>
                <span>Web</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
