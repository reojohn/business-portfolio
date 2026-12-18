import React from 'react';
import ArrowIcon from './ArrowIcon';
import {SignatureFlow} from './SignatureFlow';
import './VisitorIntro.css';

export type Destination = 'hero' | 'work' | 'skills' | 'contact';

const visitors: {title: string; detail: string; destination: Destination; avatar: string; tone: string}[] = [
  {title: 'Guest', detail: 'Explore the full portfolio', destination: 'hero', avatar: 'guest.webp', tone: 'violet'},
  {title: 'Recruiter', detail: 'Discover selected projects', destination: 'work', avatar: 'recruiter.webp', tone: 'champagne'},
  {title: 'Developer', detail: 'Explore the technical stack', destination: 'skills', avatar: 'developer.webp', tone: 'crimson'},
  {title: 'Collaborator', detail: 'Start a conversation', destination: 'contact', avatar: 'collaborator.webp', tone: 'blue'},
];

export default function VisitorIntro({onEnter}: {onEnter: (destination: Destination, welcome?: boolean) => void}) {
  return (
    <main className="visitor-entry" aria-labelledby="visitor-title">
      <SignatureFlow intro />
      <header className="entry-header">
        <div className="entry-brand">
          <img src={`${import.meta.env.BASE_URL}assets/reo-glossy-logo.png`} alt="" width="50" height="50" />
          <span>
            <strong>REO ANDOHUYAN</strong>
            <small>Independent developer</small>
          </span>
        </div>
        <span className="entry-access">No account required</span>
      </header>

      <div className="entry-content">
        <div className="entry-heading">
          <h1 id="visitor-title">Who is <em>visiting?</em></h1>
          <p id="visitor-description">Choose your path into my digital workspace. Every section remains available to everyone.</p>
        </div>

        <div className="entry-grid" role="group" aria-labelledby="visitor-title" aria-describedby="visitor-description">
          {visitors.map((visitor) => (
            <button
              type="button"
              className="entry-card"
              data-tone={visitor.tone}
              key={visitor.title}
              onClick={() => onEnter(visitor.destination)}
            >
              <span className="entry-portrait">
                <img
                  src={`${import.meta.env.BASE_URL}assets/visitor-avatars/${visitor.avatar}`}
                  alt=""
                  width="448"
                  height="448"
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
              </span>
              <span className="entry-card-copy">
                <span className="entry-card-text">
                  <strong>{visitor.title}</strong>
                  <span className="entry-card-detail">{visitor.detail}</span>
                </span>
                <span className="entry-arrow"><ArrowIcon /></span>
              </span>
            </button>
          ))}
        </div>

        <div className="entry-actions">
          <button className="entry-skip" type="button" onClick={() => onEnter('hero',false)}>
            Skip selection &amp; enter portfolio <ArrowIcon />
          </button>
        </div>
      </div>
    </main>
  );
}
