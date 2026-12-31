import type { ReactNode } from 'react';

/** RGB-coded HUE-DINI wordmark matching the ME 380 Symposium Slide 1 title palette. */
export function HueDiniWordmark() {
  return (
    <span className="huedini-wordmark">
      <span className="hd-r">H</span>
      <span className="hd-g">U</span>
      <span className="hd-b">E</span>
      -DINI
    </span>
  );
}

/** Replaces occurrences of HUE-DINI in titles with the RGB-coded wordmark. */
export function renderHueDiniTitle(text: string): ReactNode {
  if (!text.includes('HUE-DINI')) return text;
  const parts = text.split('HUE-DINI');
  return parts.map((part, idx) => (
    <span key={idx}>
      {part}
      {idx < parts.length - 1 && <HueDiniWordmark />}
    </span>
  ));
}
