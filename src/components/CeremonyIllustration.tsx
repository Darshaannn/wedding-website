export type CeremonyIllustrationType =
  | 'sakharpuda'
  | 'halad'
  | 'mehendi'
  | 'sangeet'
  | 'devak'
  | 'vivah'
  | 'reception'
  | 'grihapravesh';

interface CeremonyIllustrationProps {
  type: CeremonyIllustrationType;
  accentColor?: string;
}

export function CeremonyIllustration({
  type,
  accentColor = '#C3A064',
}: CeremonyIllustrationProps) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
    >
      {type === 'sakharpuda' && (
        <>
          <circle cx="12.5" cy="17" r="6.5" stroke={accentColor} strokeWidth="1.25" />
          <circle cx="19.5" cy="17" r="6.5" stroke={accentColor} strokeWidth="1.25" />
          <path d="M16 7L17.5 9.5L16 12L14.5 9.5L16 7Z" stroke={accentColor} strokeWidth="1.1" />
        </>
      )}
      {type === 'halad' && (
        <>
          <path d="M6 17C6 22.5 10.5 26 16 26C21.5 26 26 22.5 26 17H6Z" stroke={accentColor} strokeWidth="1.25" />
          <path d="M10 17C11.5 13.5 20.5 13.5 22 17" stroke={accentColor} strokeWidth="1.15" />
          <circle cx="16" cy="10" r="2.2" stroke={accentColor} strokeWidth="1.1" />
        </>
      )}
      {type === 'mehendi' && (
        <>
          <path d="M16 5C12 10 9 15 9 20C9 24 12.1 27 16 27C19.9 27 23 24 23 20C23 15 20 10 16 5Z" stroke={accentColor} strokeWidth="1.25" />
          <circle cx="16" cy="19" r="2.5" stroke={accentColor} strokeWidth="1.1" />
          <path d="M16 12V16.5" stroke={accentColor} strokeWidth="1.1" />
        </>
      )}
      {type === 'sangeet' && (
        <>
          <ellipse cx="16" cy="16" rx="9" ry="5.5" stroke={accentColor} strokeWidth="1.25" />
          <path d="M10 11.5L13 20.5M16 10.5V21.5M22 11.5L19 20.5" stroke={accentColor} strokeWidth="1.1" />
        </>
      )}
      {type === 'devak' && (
        <>
          <path d="M11 13H21L22.5 24C22.5 25.5 19.5 27 16 27C12.5 27 9.5 25.5 9.5 24L11 13Z" stroke={accentColor} strokeWidth="1.25" />
          <path d="M12 13C12 10 16 7 16 7C16 7 20 10 20 13" stroke={accentColor} strokeWidth="1.15" />
          <path d="M9 11L12 13M23 11L20 13" stroke={accentColor} strokeWidth="1.1" />
        </>
      )}
      {type === 'vivah' && (
        <>
          <path d="M5 13L16 6L27 13" stroke={accentColor} strokeWidth="1.25" />
          <path d="M8 13V26M24 13V26M5 26H27" stroke={accentColor} strokeWidth="1.25" />
          <path d="M12 13C13.5 16 18.5 16 20 13" stroke={accentColor} strokeWidth="1.1" />
        </>
      )}
      {type === 'reception' && (
        <>
          <circle cx="16" cy="16" r="3" stroke={accentColor} strokeWidth="1.2" />
          <path d="M16 6V11M16 21V26M6 16H11M21 16H26M9 9L12.5 12.5M19.5 19.5L23 23M23 9L19.5 12.5M12.5 19.5L9 23" stroke={accentColor} strokeWidth="1.1" />
        </>
      )}
      {type === 'grihapravesh' && (
        <>
          <path d="M8 26V10C8 7.5 11.5 6 16 6C20.5 6 24 7.5 24 10V26" stroke={accentColor} strokeWidth="1.25" />
          <path d="M5 26H27" stroke={accentColor} strokeWidth="1.25" />
          <circle cx="16" cy="19" r="2.5" stroke={accentColor} strokeWidth="1.1" />
        </>
      )}
    </svg>
  );
}
