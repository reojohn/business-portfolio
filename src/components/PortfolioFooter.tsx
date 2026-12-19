import React from 'react';
import './PortfolioFooter.css';

export default function PortfolioFooter() {
  const assets = `${import.meta.env.BASE_URL}assets/`;
  return (
    <footer className="portfolio-footer-shell">
      <div className="portfolio-footer-actions">
        <a className="portfolio-footer-return" href="#hero">
          <span>Back to top</span>
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d="M12 19V5m-5 5 5-5 5 5"/>
          </svg>
        </a>
      </div>
      <div className="portfolio-footer-artwork">
        <picture className="portfolio-footer-banner">
          <source media="(max-width: 760px)" srcSet={`${assets}reo-footer-mobile.webp`} width={1080} height={360} />
          <img
            src={`${assets}reo-footer-desktop.webp`}
            width={2172}
            height={362}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </picture>
        <span className="portfolio-footer-name">REO ANDOHUYAN</span>
      </div>
    </footer>
  );
}
