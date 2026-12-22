'use client';

import { useEffect } from 'react';
import Navbar from './Navbar';
import Hero from './Hero';
import TrustBar from './TrustBar';
import MarketContext from './MarketContext';
import HowItWorks from './HowItWorks';
import Services from './Services';
import WhySpeakwide from './WhySpeakwide';
import Audience from './Audience';
import Compliance from './Compliance';
import Pricing from './Pricing';
import AppDownload from './AppDownload';
import Subscribe from './Subscribe';
import Insights from './Insights';
import ContactForm from './ContactForm';
import FAQ from './FAQ';
import Footer from './Footer';
import type { IArticleSummary } from '@/lib/githubArticles';

interface ISpeakwideLandingProps {
  articles: IArticleSummary[];
}

export default function SpeakwideLanding({ articles }: ISpeakwideLandingProps) {
  // Scroll entrance animations
  useEffect(() => {
    const animTargets =
      '.sw-step-card,.sw-service-card,.sw-feat-card,.sw-comp-card,.sw-price-card,.sw-testi-card,.sw-faq-item,.sw-mstat,.sw-market-point,.sw-aud-card';

    const elements = document.querySelectorAll<HTMLElement>(animTargets);

    elements.forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(22px)';
      el.style.transition = `opacity 0.5s ease ${(i % 4) * 0.07}s, transform 0.5s ease ${
        (i % 4) * 0.07
      }s`;
    });

    const io = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            const el = e.target as HTMLElement;
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.08 }
    );

    elements.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <Navbar />
      <Hero />
      <TrustBar />
      <MarketContext />
      <HowItWorks />
      <Services />
      <WhySpeakwide />
      <Audience />
      <Compliance />
      <Pricing />
      <AppDownload />
      <Subscribe />
      <Insights articles={articles} />
      <FAQ />
      <ContactForm />
      <Footer />
    </>
  );
}
