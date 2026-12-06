export function MaharashtrianBride({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Maroon Blouse */}
      <path d="M-6 12C-6 9 6 9 6 12L7 19H-7L-6 12Z" fill="#681E2D" />
      {/* Green Paithani / Nauvari Saree with Gold Zari Border */}
      <path d="M-7 18H7L10 40C4 42 -4 42 -10 40L-7 18Z" fill="#234637" stroke="#C3A064" strokeWidth="1.2" />
      <path d="M-6 14L7 37" stroke="#C3A064" strokeWidth="1.8" />
      <path d="M-9 39H9" stroke="#C3A064" strokeWidth="1.6" />
      {/* Arms & Green Bangles */}
      <path d="M-6 13L-10 23M6 13L10 23" stroke="#E2A988" strokeWidth="2" strokeLinecap="round" />
      <circle cx="-9" cy="21" r="1.2" fill="#234637" />
      <circle cx="9" cy="21" r="1.2" fill="#234637" />
      {/* Neck & Face */}
      <rect x="-2" y="5" width="4" height="5" fill="#E2A988" />
      <circle cx="0" cy="0" r="5.8" fill="#E2A988" />
      {/* Hair Bun + White Mogra Gajra */}
      <path d="M-5.8 -1C-5.8 -7 5.8 -7 5.8 -1" fill="#241816" />
      <circle cx="5.5" cy="-2" r="2.8" fill="#241816" />
      <path d="M4 -4.5C6.5 -4 7.5 -1 6 1" stroke="#F7EFDF" strokeWidth="1.8" strokeDasharray="1.5 1.5" strokeLinecap="round" />
      {/* Mundavalya */}
      <path d="M-5 -3.5H5" stroke="#F7EFDF" strokeWidth="1.2" strokeDasharray="1.5 1.5" />
      {/* Eyes, Bindi, Nath & Smile */}
      <circle cx="-2" cy="-0.5" r="0.7" fill="#241816" />
      <circle cx="2" cy="-0.5" r="0.7" fill="#241816" />
      <circle cx="0" cy="-2.6" r="0.85" fill="#681E2D" />
      <circle cx="-1.8" cy="1.2" r="1.2" stroke="#C3A064" strokeWidth="0.7" fill="none" />
      <path d="M-1.6 2.6Q0 3.8 1.6 2.6" stroke="#681E2D" strokeWidth="0.9" strokeLinecap="round" />
    </g>
  );
}

export function MandapLandmark({
  mandapState = 'bride-only',
}: {
  mandapState?: 'bride-only' | 'both' | 'empty';
}) {
  return (
    <svg
      width="144"
      height="102"
      viewBox="0 0 144 102"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {/* Raised Platform */}
      <rect x="8" y="88" width="128" height="10" rx="2" fill="#C3A064" />
      <rect x="14" y="83" width="116" height="6" rx="1" fill="#681E2D" />

      {/* Four Decorative Carved Pillars */}
      <rect x="18" y="28" width="6" height="55" fill="#F7EFDF" stroke="#C3A064" strokeWidth="1" />
      <rect x="34" y="32" width="5" height="51" fill="#EADCC3" stroke="#C3A064" strokeWidth="0.9" />
      <rect x="105" y="32" width="5" height="51" fill="#EADCC3" stroke="#C3A064" strokeWidth="0.9" />
      <rect x="120" y="28" width="6" height="55" fill="#F7EFDF" stroke="#C3A064" strokeWidth="1" />

      {/* Marigold & Mogra Garlands */}
      <circle cx="21" cy="36" r="2.2" fill="#C98536" />
      <circle cx="21" cy="43" r="2.2" fill="#F7EFDF" />
      <circle cx="123" cy="36" r="2.2" fill="#C98536" />
      <circle cx="123" cy="43" r="2.2" fill="#F7EFDF" />

      {/* Rich Wine-Red & Ivory Canopy */}
      <path d="M6 30L72 6L138 30H6Z" fill="#681E2D" stroke="#C3A064" strokeWidth="1.5" />
      <path d="M26 30C42 40 58 40 72 30C86 40 102 40 118 30" stroke="#C98536" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="72" cy="5" r="3.5" fill="#C3A064" />

      {/* Traditional Brass Diyas */}
      <path d="M12 83L16 83L15 80H13L12 83Z" fill="#C3A064" />
      <circle cx="14" cy="78" r="1.5" fill="#D49B27" />
      <path d="M128 83L132 83L131 80H129L128 83Z" fill="#C3A064" />
      <circle cx="130" cy="78" r="1.5" fill="#D49B27" />

      {/* Mutually Exclusive Mandap Occupants */}
      {mandapState === 'bride-only' && <MaharashtrianBride x={78} y={43} />}
      {mandapState === 'both' && (
        <g>
          {/* Groom inside Mandap */}
          <g transform="translate(56, 42)">
            <path d="M-6 12C-6 9 6 9 6 12L7 40H-7L-6 12Z" fill="#F7EFDF" stroke="#C3A064" strokeWidth="1" />
            <path d="M-5 11L5 28" stroke="#681E2D" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="-2" y="5" width="4" height="5" fill="#D99B78" />
            <circle cx="0" cy="0" r="5.2" fill="#D99B78" />
            <path d="M-5.5 -2C-5.5 -8 5.5 -8 5.5 -2Z" fill="#C98536" stroke="#681E2D" strokeWidth="0.8" />
            <circle cx="-1.8" cy="-0.5" r="0.65" fill="#241816" />
            <circle cx="1.8" cy="-0.5" r="0.65" fill="#241816" />
          </g>
          <MaharashtrianBride x={82} y={43} />
        </g>
      )}
    </svg>
  );
}

export function BrideSideGuests() {
  return (
    <svg
      width="126"
      height="72"
      viewBox="0 0 126 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {/* Guest 1: Woman with Aarti Thali */}
      <g>
        <path d="M12 36C12 32 24 32 24 36L26 66H10L12 36Z" fill="#B86B77" stroke="#C3A064" strokeWidth="0.9" />
        <circle cx="18" cy="26" r="4.8" fill="#E2A988" />
        <path d="M13 24C13 20 23 20 23 24" fill="#241816" />
        <circle cx="16.5" cy="25.5" r="0.6" fill="#241816" />
        <circle cx="19.5" cy="25.5" r="0.6" fill="#241816" />
        {/* Aarti Thali */}
        <ellipse cx="7" cy="42" rx="6" ry="2.2" fill="#C3A064" />
        <circle cx="7" cy="39.5" r="1.4" fill="#D49B27" />
      </g>

      {/* Guest 2: Man in Festive Kurta */}
      <g>
        <path d="M40 34C40 30 52 30 52 34L53 66H39L40 34Z" fill="#F7EFDF" stroke="#C3A064" strokeWidth="0.9" />
        <circle cx="46" cy="24" r="4.8" fill="#E2A988" />
        <path d="M41 22C41 18 51 18 51 22" fill="#241816" />
        <circle cx="44.5" cy="23.5" r="0.6" fill="#241816" />
        <circle cx="47.5" cy="23.5" r="0.6" fill="#241816" />
      </g>

      {/* Guest 3: Woman in Marigold Saree */}
      <g>
        <path d="M68 36C68 32 80 32 80 36L82 66H66L68 36Z" fill="#C98536" stroke="#681E2D" strokeWidth="0.9" />
        <circle cx="74" cy="26" r="4.8" fill="#E2A988" />
        <path d="M69 24C69 20 79 20 79 24" fill="#241816" />
        <circle cx="72.5" cy="25.5" r="0.6" fill="#241816" />
        <circle cx="75.5" cy="25.5" r="0.6" fill="#241816" />
      </g>

      {/* Guest 4: Elder in Paithani Green */}
      <g>
        <path d="M96 35C96 31 108 31 108 35L110 66H94L96 35Z" fill="#234637" stroke="#C3A064" strokeWidth="0.9" />
        <circle cx="102" cy="25" r="4.8" fill="#E2A988" />
        <path d="M97 23C97 19 107 19 107 23" fill="#4A4A4A" />
        <circle cx="100.5" cy="24.5" r="0.6" fill="#241816" />
        <circle cx="103.5" cy="24.5" r="0.6" fill="#241816" />
      </g>
    </svg>
  );
}

export function HomeLandmark({ doorOpenProgress = 0 }: { doorOpenProgress?: number }) {
  const doorScale = Math.max(0.22, 1 - doorOpenProgress * 0.78);
  return (
    <svg
      width="164"
      height="110"
      viewBox="0 0 164 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {/* Wada Exterior Walls */}
      <rect x="24" y="40" width="116" height="60" rx="2" fill="#F7EFDF" stroke="#C3A064" strokeWidth="1.5" />

      {/* Sloping Terracotta Tiled Roof */}
      <path d="M12 44L82 10L152 44H12Z" fill="#681E2D" stroke="#C3A064" strokeWidth="1.5" />

      {/* Decorative Wooden Windows */}
      <rect x="34" y="54" width="16" height="18" rx="1" fill="#EADCC3" stroke="#681E2D" strokeWidth="1.2" />
      <line x1="42" y1="54" x2="42" y2="72" stroke="#681E2D" strokeWidth="0.9" />
      <rect x="114" y="54" width="16" height="18" rx="1" fill="#EADCC3" stroke="#681E2D" strokeWidth="1.2" />
      <line x1="122" y1="54" x2="122" y2="72" stroke="#681E2D" strokeWidth="0.9" />

      {/* Warm Interior Glow */}
      <rect x="66" y="52" width="32" height="48" fill="#D49B27" fillOpacity={0.25 + doorOpenProgress * 0.45} />

      {/* Carved Wooden Double Doors */}
      <rect
        x="66"
        y="52"
        width="16"
        height="48"
        fill="#5C3A21"
        stroke="#C3A064"
        strokeWidth="1"
        style={{ transformOrigin: '66px 76px', transform: `scaleX(${doorScale})` }}
      />
      <rect
        x="82"
        y="52"
        width="16"
        height="48"
        fill="#5C3A21"
        stroke="#C3A064"
        strokeWidth="1"
        style={{ transformOrigin: '98px 76px', transform: `scaleX(${doorScale})` }}
      />

      {/* Marigold & Mango-Leaf Toran */}
      <path d="M62 52C70 58 94 58 102 52" stroke="#234637" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="72" cy="55" r="2" fill="#C98536" />
      <circle cx="82" cy="56" r="2" fill="#D49B27" />
      <circle cx="92" cy="55" r="2" fill="#C98536" />

      {/* Entrance Steps & Rangoli */}
      <rect x="60" y="100" width="44" height="5" fill="#C3A064" />
      <circle cx="82" cy="108" r="3" fill="#B86B77" />

      {/* Tulsi Vrindavan & Brass Diyas */}
      <rect x="12" y="84" width="10" height="16" fill="#EADCC3" stroke="#C3A064" strokeWidth="1" />
      <circle cx="17" cy="80" r="4" fill="#234637" />
      <circle cx="60" cy="98" r="1.8" fill="#D49B27" />
      <circle cx="104" cy="98" r="1.8" fill="#D49B27" />
    </svg>
  );
}

export function NewlywedCouple() {
  return (
    <svg
      width="74"
      height="68"
      viewBox="0 0 74 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {/* Navra (Groom) */}
      <g>
        <path d="M18 48L16 64M26 48L28 64" stroke="#241816" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M15 28C15 24 29 24 29 28L30 48H14L15 28Z" fill="#F7EFDF" stroke="#C3A064" strokeWidth="1" />
        <path d="M16 27L27 44" stroke="#681E2D" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="22" cy="19" r="5" fill="#E2A988" />
        <path d="M16 17C16 11 28 11 28 17Z" fill="#C98536" stroke="#681E2D" strokeWidth="0.8" />
        <circle cx="20.5" cy="18.5" r="0.65" fill="#241816" />
        <circle cx="23.5" cy="18.5" r="0.65" fill="#241816" />
        <path d="M20.8 21Q22 22 23.2 21" stroke="#681E2D" strokeWidth="0.8" strokeLinecap="round" />
      </g>

      {/* Patni (Bride) — Identical Maharashtrian Bride walking side-by-side */}
      <MaharashtrianBride x={50} y={22} />
    </svg>
  );
}
