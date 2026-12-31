export type OrgId = 'ETCH' | 'NLK' | 'HUE' | 'FSAE' | 'CNC' | 'INR' | 'TMMC' | 'NSWD' | 'LAB';

export function slugToOrgId(slug: string): OrgId {
  switch (slug) {
    case 'etched':
      return 'ETCH';
    case 'neuralink':
      return 'NLK';
    case 'hue-dini':
      return 'HUE';
    case 'fsae-uprights':
      return 'FSAE';
    case 'desktop-cnc':
      return 'CNC';
    case 'inertia':
      return 'INR';
    case 'toyota':
      return 'TMMC';
    case 'north-star':
      return 'NSWD';
    default:
      return 'LAB';
  }
}

interface OrgLogoProps {
  id: OrgId;
  size?: number;
  fillTile?: boolean;
  className?: string;
}

/** Authentic simplified brand marks faithful to each organization's real identity. */
export function OrgLogo({ id, size = 22, fillTile = false, className }: OrgLogoProps) {
  const s = size;

  if (id === 'ETCH') {
    // Minimal monochrome Etched die mark: rounded square border with lower geometric bar
    return (
      <svg
        width={fillTile ? '100%' : s}
        height={fillTile ? '100%' : s}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-hidden="true"
        style={{ flexShrink: 0, display: 'block' }}
      >
        <rect x="0" y="0" width="24" height="24" rx={fillTile ? 0 : 4} fill="#0e1014" />
        <rect
          x="4.5"
          y="4.5"
          width="15"
          height="15"
          rx="3"
          stroke="#f2f3f5"
          strokeWidth="1.6"
        />
        <rect x="7.5" y="13.5" width="9" height="3.2" rx="0.8" fill="#f2f3f5" />
      </svg>
    );
  }

  if (id === 'NLK') {
    const w = Math.round(s * 1.38);
    return (
      <svg
        width={w}
        height={s}
        viewBox="0 0 32 22"
        fill="none"
        className={className}
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <path
          d="M 16.0 13.4 L 2.8 13.4 L 12.2 3.6 C 14.0 1.7 16.8 2.2 17.3 5.2 L 19.3 17.8 C 19.7 20.0 21.6 20.4 23.0 19.0 L 28.6 13.4 L 21.4 13.4"
          stroke="currentColor"
          strokeWidth={2.15}
          strokeLinecap="butt"
          strokeLinejoin="miter"
          strokeMiterlimit={6}
        />
        <path
          d="M 24.4 8.6 V 2.2 H 25.8 L 27.75 6.05 V 2.2 H 29.0 V 8.6 H 27.65 L 25.65 4.65 V 8.6 Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (id === 'HUE') {
    // Magician's top-hat silhouette framing a cantilevered gantry & cube (Symposium Slide 1)
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" style={{ flexShrink: 0 }}>
        <path d="M6.5 16.5V7c0-1.6 2.5-2.6 5.5-2.6s5.5 1 5.5 2.6v9.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth={1.5} />
        <ellipse cx="12" cy="17.2" rx="9" ry="2.2" fill="none" stroke="currentColor" strokeWidth={1.6} />
        <path d="M8.5 15.2V8.8h6.2" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" />
        <path d="M12.5 8.8v2.2" stroke="currentColor" strokeWidth={1.2} />
        <path d="M11 11.1h3l-.6 1.1h-1.8z" stroke="currentColor" strokeWidth={1.1} />
        <polygon points="12.5,12.5 14.5,13.6 12.5,14.7 10.5,13.6" fill="#38bdf8" />
        <polygon points="10.5,13.6 12.5,14.7 12.5,16.6 10.5,15.5" fill="#ef4444" />
        <polygon points="14.5,13.6 12.5,14.7 12.5,16.6 14.5,15.5" fill="#22c55e" />
      </svg>
    );
  }

  if (id === 'FSAE') {
    // Faithful UW Formula Electric slanted italic UWFE + 3x4 gold checkerboard (uwfsae.ca)
    const w = Math.round(s * 1.45);
    return (
      <svg width={w} height={s} viewBox="0 0 36 24" fill="none" className={className} aria-hidden="true" style={{ flexShrink: 0 }}>
        <g transform="skewX(-14) translate(4 0)">
          <text x="0" y="15.5" fill="currentColor" fontFamily="'Space Grotesk', sans-serif" fontWeight="700" fontSize="9.2" letterSpacing="-0.5">
            UWFE
          </text>
          {/* Slanted 3x4 alternating gold checkerboard right of E */}
          <g fill="#f2a900">
            <rect x="24.5" y="6.8" width="2.1" height="2.1" />
            <rect x="28.7" y="6.8" width="2.1" height="2.1" />
            <rect x="26.6" y="8.9" width="2.1" height="2.1" />
            <rect x="24.5" y="11" width="2.1" height="2.1" />
            <rect x="28.7" y="11" width="2.1" height="2.1" />
            <rect x="26.6" y="13.1" width="2.1" height="2.1" />
          </g>
        </g>
        <rect x="2" y="18.2" width="15" height="1.5" rx="0.5" fill="#f2a900" />
        <rect x="18" y="18.2" width="14" height="1.5" rx="0.5" fill="currentColor" fillOpacity="0.55" />
      </svg>
    );
  }

  if (id === 'INR') {
    // Faithful Inertia PD emblem: deep indigo field, upright bold 'i' stem with golden-yellow dot
    return (
      <svg
        width={fillTile ? '100%' : s}
        height={fillTile ? '100%' : s}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-hidden="true"
        style={{ flexShrink: 0, display: 'block' }}
      >
        <rect x="0" y="0" width="24" height="24" rx={fillTile ? 0 : 4} fill="#1b1054" />
        <circle cx="12" cy="6.2" r="2.35" fill="#ffc20e" />
        <rect x="9.85" y="10.4" width="4.3" height="10.2" rx="0.2" fill="#ffffff" />
      </svg>
    );
  }

  if (id === 'TMMC') {
    // Faithful TMMC framed pointed-arch / stylized 'A' ribbon mark (TMMC logo master)
    const tmmcPath =
      'M 9.85 4.65 H 6.2 C 4.1 4.65 3.65 5.4 3.55 7.4 L 3.2 19.3 C 3.15 21.3 4.1 22.2 6.0 22.2 H 8.4 L 12 8.6 L 15.6 22.2 H 18.0 C 19.9 22.2 20.85 21.3 20.8 19.3 L 20.45 7.4 C 20.35 5.4 19.9 4.65 17.8 4.65 H 14.15 L 14.82 6.75 H 17.4 C 18.15 6.75 18.35 7.1 18.4 7.9 L 18.7 19.1 C 18.72 19.95 18.35 20.2 17.9 20.0 L 12 1.4 L 6.1 20.0 C 5.65 20.2 5.28 19.95 5.3 19.1 L 5.6 7.9 C 5.65 7.1 5.85 6.75 6.6 6.75 H 9.18 Z';
    return (
      <svg
        width={fillTile ? Math.round(s * 0.9) : s}
        height={s}
        viewBox="2.5 1 19 21.6"
        fill="none"
        className={className}
        aria-hidden="true"
        style={{ flexShrink: 0, display: 'block' }}
      >
        <path d={tmmcPath} fill="#e51529" />
      </svg>
    );
  }

  if (id === 'NSWD') {
    // Faithful North Star Windows & Doors emblem: deep-navy field + sharp 8-point compass star
    return (
      <svg
        width={fillTile ? '100%' : s}
        height={fillTile ? '100%' : s}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-hidden="true"
        style={{ flexShrink: 0, display: 'block' }}
      >
        <rect x="0" y="0" width="24" height="24" rx={fillTile ? 0 : 3} fill="#14365d" />
        {/* 4 shorter diagonal rays */}
        <polygon points="12,12 10.6,10.6 6.6,6.6 12,10.2" fill="#ffffff" fillOpacity="0.92" />
        <polygon points="12,12 13.4,10.6 17.4,6.6 13.8,12" fill="#ffffff" fillOpacity="0.92" />
        <polygon points="12,12 13.4,13.4 17.4,17.4 12,13.8" fill="#ffffff" fillOpacity="0.92" />
        <polygon points="12,12 10.6,13.4 6.6,17.4 10.2,12" fill="#ffffff" fillOpacity="0.92" />
        {/* 4 long slender cardinal rays */}
        <polygon points="12,2.2 13.55,10.45 21.8,12 13.55,13.55 12,21.8 10.45,13.55 2.2,12 10.45,10.45" fill="#ffffff" />
      </svg>
    );
  }

  if (id === 'CNC') {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" style={{ flexShrink: 0 }}>
        <circle cx="12" cy="12" r="7.5" strokeOpacity="0.45" />
        <path d="M12 2.5v3.2M12 18.3v3.2M2.5 12h3.2M18.3 12h3.2" />
        <path d="M12 7.2l3.8 6.6H8.2Z" />
        <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // LAB
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M12 3.5l7.5 4.3v8.4L12 20.5l-7.5-4.3V7.8Z" />
      <path d="M4.5 7.8L12 12l7.5-4.2M12 12v8.5" />
    </svg>
  );
}
