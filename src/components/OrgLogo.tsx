export type OrgId = 'NLK' | 'HUE' | 'FSAE' | 'CNC' | 'INR' | 'TMMC' | 'NSWD' | 'LAB';

export function slugToOrgId(slug: string): OrgId {
  switch (slug) {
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
  className?: string;
}

/** Authentic simplified brand marks faithful to each organization's real identity. */
export function OrgLogo({ id, size = 22, className }: OrgLogoProps) {
  const s = size;

  if (id === 'NLK') {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" style={{ flexShrink: 0 }}>
        <path d="M5 17V7.5L13.5 16.5" />
        <path d="M13.5 16.5L19 7.5" />
        <path d="M8.5 17H19" strokeWidth={1.6} />
        <circle cx="19" cy="7.5" r="1.25" fill="currentColor" stroke="none" />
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
    // Faithful Inertia PD favicon: forward-italicized lowercase 'a' + golden-yellow top-right dot
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" style={{ flexShrink: 0 }}>
        <g transform="skewX(-12) translate(3.5 0)">
          <path
            d="M7.2 10.6c.7-1.6 2.2-2.4 4.1-2.4 2.5 0 4.1 1.4 4.1 3.9v5.9h-2.5v-1.2c-.7.9-1.8 1.5-3.2 1.5-2.1 0-3.6-1.2-3.6-3.1 0-2 1.5-3.2 4.2-3.4l2.6-.2v-.2c0-1.1-.7-1.7-1.9-1.7-1 0-1.8.4-2.1 1.1l-1.7-.4Zm5.7 3-2.2.2c-1.3.1-2 .6-2 1.4 0 .8.7 1.3 1.7 1.3 1.5 0 2.5-.9 2.5-2.2v-.7Z"
            fill="currentColor"
          />
        </g>
        <circle cx="18.2" cy="5.6" r="2.35" fill="#fdb913" />
      </svg>
    );
  }

  if (id === 'TMMC') {
    // Faithful TMMC framed pointed-arch / stylized 'A' ribbon mark (tmmc.ca & airbag BOM title block)
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" style={{ flexShrink: 0 }}>
        <rect x="1.5" y="1.5" width="21" height="21" rx="3" fill="#c8102e" />
        <path
          d="M9.6 7.3H6.2a1.8 1.8 0 0 0-1.8 1.8v4.6a2.3 2.3 0 0 0 4.05 1.5L12 10.6l3.55 4.6a2.3 2.3 0 0 0 4.05-1.5V9.1a1.8 1.8 0 0 0-1.8-1.8h-3.4"
          stroke="#ffffff"
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="12"
          y="20.4"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily="'Space Grotesk', sans-serif"
          fontWeight="700"
          fontSize="5.2"
          letterSpacing="0.3"
          transform="skewX(-10) translate(3.2 0)"
        >
          TMMC
        </text>
      </svg>
    );
  }

  if (id === 'NSWD') {
    // Faithful North Star Windows & Doors emblem: deep-navy square + sharp 8-point compass star
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" style={{ flexShrink: 0 }}>
        <rect x="2" y="2" width="20" height="20" rx="2.5" fill="#14365d" stroke="rgba(255,255,255,0.2)" strokeWidth={0.8} />
        {/* 4 shorter diagonal rays */}
        <polygon points="12,12 10.8,10.8 7.2,7.2 12,10.4" fill="#ffffff" fillOpacity="0.9" />
        <polygon points="12,12 13.2,10.8 16.8,7.2 13.6,12" fill="#ffffff" fillOpacity="0.9" />
        <polygon points="12,12 13.2,13.2 16.8,16.8 12,13.6" fill="#ffffff" fillOpacity="0.9" />
        <polygon points="12,12 10.8,13.2 7.2,16.8 10.4,12" fill="#ffffff" fillOpacity="0.9" />
        {/* 4 long slender cardinal rays */}
        <polygon points="12,3.4 13.4,10.6 20.6,12 13.4,13.4 12,20.6 10.6,13.4 3.4,12 10.6,10.6" fill="#ffffff" />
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
