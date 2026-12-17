'use client';

import { useEffect } from 'react';

export function useScrollAnimations() {
  useEffect(() => {
    const animTargets =
      '.sw-step-card,.sw-service-card,.sw-feat-card,.sw-comp-card,.sw-price-card,.sw-testi-card,.sw-faq-item,.sw-mstat,.sw-market-point,.sw-aud-card';

    const elements = document.querySelectorAll<HTMLElement>(animTargets);

    elements.forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(22px)';
      el.style.transition = `opacity 0.5s ease ${(i % 4) * 0.07}s, transform 0.5s ease ${(i % 4) * 0.07}s`;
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
}
