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

/** Crisp single-ink geometric brand/project marks for headers, rows, and readouts. */
export function OrgLogo({ id, size = 20, className }: OrgLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      {id === 'NLK' && (
        <>
          <path d="M5 17V7.5L13.5 16.5" />
          <path d="M13.5 16.5L19 7.5" />
          <path d="M8.5 17H19" strokeWidth={1.5} />
          <circle cx="19" cy="7.5" r="1.2" fill="currentColor" stroke="none" />
        </>
      )}

      {id === 'HUE' && (
        <>
          <path d="M3 18.5h18" />
          <path d="M7.5 18.5V6.5h9v12" strokeWidth={1.5} />
          <path d="M7.5 10h9" strokeWidth={1.4} />
          <path d="M12 10v2.5" strokeWidth={1.4} />
          <path d="M10.4 12.5h3.2l-.7 1.3h-1.8z" strokeWidth={1.2} />
          <rect x="10.2" y="14.2" width="3.6" height="3.2" rx="0.4" fill="currentColor" fillOpacity="0.28" strokeWidth={1.2} />
        </>
      )}

      {id === 'FSAE' && (
        <>
          <path d="M12 3.2c1.2 0 1.9 2.3 2.1 5.4l1.2 4.6c.2 1.8-.3 4.8-.9 6.6H9.6c-.6-1.8-1.1-4.8-.9-6.6l1.2-4.6C10.1 5.5 10.8 3.2 12 3.2Z" />
          <rect x="4.5" y="6.2" width="3.1" height="4.2" rx="0.8" fill="currentColor" stroke="none" />
          <rect x="16.4" y="6.2" width="3.1" height="4.2" rx="0.8" fill="currentColor" stroke="none" />
          <rect x="3.8" y="14.8" width="3.6" height="5" rx="0.9" fill="currentColor" stroke="none" />
          <rect x="16.6" y="14.8" width="3.6" height="5" rx="0.9" fill="currentColor" stroke="none" />
          <path d="M7.6 8.3h2.1M14.3 8.3h2.1M7.4 17.3h1.8M14.8 17.3h1.8" strokeWidth={1.3} />
          <path d="M8.5 3.8h7" strokeWidth={1.5} />
        </>
      )}

      {id === 'CNC' && (
        <>
          <circle cx="12" cy="12" r="7.5" strokeOpacity="0.45" />
          <path d="M12 2.5v3.2M12 18.3v3.2M2.5 12h3.2M18.3 12h3.2" strokeWidth={1.5} />
          <path d="M12 7.2l3.8 6.6H8.2Z" strokeWidth={1.5} />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </>
      )}

      {id === 'INR' && (
        <>
          <path d="M9.5 6.5h5M9.5 17.5h5M12 6.5v11" strokeWidth={2} />
          <path d="M6.2 15.2a7 7 0 0 1 0-6.4" strokeWidth={1.4} />
          <path d="M17.8 8.8a7 7 0 0 1 0 6.4" strokeWidth={1.4} />
        </>
      )}

      {id === 'TMMC' && (
        <>
          <ellipse cx="12" cy="12" rx="9" ry="5.8" strokeWidth={1.6} />
          <ellipse cx="12" cy="12" rx="2.7" ry="5.6" strokeWidth={1.5} />
          <ellipse cx="12" cy="9.6" rx="5.5" ry="2.2" strokeWidth={1.4} />
        </>
      )}

      {id === 'NSWD' && (
        <>
          <rect x="4" y="4" width="16" height="16" rx="2" strokeWidth={1.5} strokeOpacity="0.6" />
          <path
            d="M12 6.3l1.35 4.35L17.7 12l-4.35 1.35L12 17.7l-1.35-4.35L6.3 12l4.35-1.35Z"
            fill="currentColor"
            fillOpacity="0.22"
            strokeWidth={1.4}
          />
        </>
      )}

      {id === 'LAB' && (
        <>
          <path d="M12 3.5l7.5 4.3v8.4L12 20.5l-7.5-4.3V7.8Z" strokeWidth={1.6} />
          <path d="M4.5 7.8L12 12l7.5-4.2M12 12v8.5" strokeWidth={1.4} />
        </>
      )}
    </svg>
  );
}
