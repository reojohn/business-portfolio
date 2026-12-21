import React from 'react';

const SECTION_IDS = ['hero', 'about', 'work', 'skills', 'journey', 'top-picks', 'contact'];
const DESKTOP_TELEMETRY = '(min-width: 1000px)';

// Both header instances share the existing scroll/section tracking in PortfolioMotion.
export default function NavbarTelemetry() {
  return (
    <div className="nav-telemetry" data-nav-telemetry data-bay-visible="false">
      <div className="telemetry-track telemetry-track--section" aria-hidden="true">
        <span className="telemetry-steps">
          {SECTION_IDS.map((id, index) => <i key={id} data-nav-step={index + 1} data-lit={index === 0 ? 'true' : 'false'} />)}
        </span>
        <span className="telemetry-divider" />
        <span data-nav-section-readout>01/07</span>
      </div>
      <div className="telemetry-track telemetry-track--progress" aria-hidden="true">
        <span className="telemetry-meter"><i /></span>
        <span className="telemetry-divider" />
        <span data-nav-progress-value>0%</span>
      </div>
      <div className="telemetry-bay">
        <div className="telemetry-explored" role="progressbar" aria-label="Portfolio scroll progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} data-nav-progressbar>
          <span className="telemetry-ring" aria-hidden="true" />
          <span><b data-nav-progress-value>0%</b> EXPLORED</span>
        </div>
        <span className="telemetry-divider" aria-hidden="true" />
        <div className="telemetry-clock">
          <span className="telemetry-clock-icon" aria-hidden="true" />
          <time data-nav-clock title="Philippine time (UTC+8)">--:-- --</time>
        </div>
        <span className="telemetry-divider" aria-hidden="true" />
        <a className="telemetry-back-top" href="#hero" aria-label="Back to top" title="Back to top">
          <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V4m-6 6 6-6 6 6" /></svg>
        </a>
      </div>
    </div>
  );
}

export function connectNavbarTelemetry() {
  const roots = Array.from(document.querySelectorAll<HTMLElement>('[data-nav-telemetry]'));
  const views = roots.map(root => ({
    root,
    percentages: Array.from(root.querySelectorAll<HTMLElement>('[data-nav-progress-value]')),
    progressbar: root.querySelector<HTMLElement>('[data-nav-progressbar]'),
    section: root.querySelector<HTMLElement>('[data-nav-section-readout]'),
    steps: Array.from(root.querySelectorAll<HTMLElement>('[data-nav-step]')),
    clock: root.querySelector<HTMLTimeElement>('[data-nav-clock]'),
  }));
  const desktop = window.matchMedia(DESKTOP_TELEMETRY);
  const clockFormat = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', hour12: true,
  });
  let lastPercent = -1, lastSection = -1;
  let currentFraction = 0, currentId = 'hero';
  let clockTimer: number | undefined;
  const update = (fraction: number, id: string) => {
    currentFraction = fraction;
    currentId = id;
    if (!desktop.matches) return;
    const percent = Math.round(Math.max(0, Math.min(1, fraction)) * 100);
    const section = Math.max(0, SECTION_IDS.indexOf(id)) + 1;
    if (percent === lastPercent && section === lastSection) return;
    for (const view of views) {
      if (percent !== lastPercent) {
        view.root.style.setProperty('--nav-live-progress', `${percent}%`);
        for (const el of view.percentages) el.textContent = `${percent}%`;
        view.progressbar?.setAttribute('aria-valuenow', String(percent));
      }
      if (section !== lastSection) {
        // Keep the hero and pre-About area clean; reveal the bay from About onward.
        view.root.dataset.bayVisible = String(section >= 2);
        if (view.section) view.section.textContent = String(section).padStart(2, '0') + '/07';
        view.steps.forEach((step, index) => step.dataset.lit = String(index < section));
      }
    }
    lastPercent = percent;
    lastSection = section;
  };
  const refreshClock = () => {
    window.clearTimeout(clockTimer);
    if (!desktop.matches || document.hidden) return;
    const now = new Date();
    const value = clockFormat.format(now);
    for (const view of views) {
      if (!view.clock) continue;
      view.clock.textContent = value;
      view.clock.dateTime = now.toISOString();
    }
    // Update on the next actual minute boundary, not on each animation frame.
    clockTimer = window.setTimeout(refreshClock, 60000 - now.getTime() % 60000 + 50);
  };
  const onViewportChange = () => {
    update(currentFraction, currentId);
    refreshClock();
  };
  desktop.addEventListener('change', onViewportChange);
  document.addEventListener('visibilitychange', refreshClock);
  onViewportChange();
  return {
    update,
    dispose() {
      desktop.removeEventListener('change', onViewportChange);
      document.removeEventListener('visibilitychange', refreshClock);
      window.clearTimeout(clockTimer);
    },
  };
}
