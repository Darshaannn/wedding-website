import './BaraatProcession.css';

export function BaraatProcession({ showGroom = true }: { showGroom?: boolean }) {
  return (
    <div className="baraat-container" aria-hidden="true">
      <svg
        viewBox="0 -26 360 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="baraat-svg"
      >
        {/* Subtle floating marigold petals */}
        <ellipse className="baraat-petal" cx="295" cy="18" rx="3" ry="1.6" fill="#C98536" />
        <ellipse className="baraat-petal" cx="170" cy="14" rx="2.5" ry="1.4" fill="#D49B27" style={{ animationDelay: '0.8s' }} />
        <ellipse className="baraat-petal" cx="95" cy="20" rx="2.8" ry="1.5" fill="#C98536" style={{ animationDelay: '1.5s' }} />

        {/* Dancer 2 (Far Left, Paithani Green kurta) */}
        <g className="baraat-dancer-2">
          <path d="M27 62L24 80M35 62L38 80" stroke="#241816" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M24 44C24 40 38 40 38 44L39 63H23L24 44Z" fill="#234637" />
          <path d="M24 46L16 34M38 46L45 35" stroke="#D99B78" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="31" cy="35" r="4.5" fill="#D99B78" />
          <path d="M26 33C26 29 36 29 36 33Z" fill="#C98536" />
        </g>

        {/* Dancer 1 (Marigold kurta, celebratory pose) */}
        <g className="baraat-dancer-1">
          <path d="M67 62L63 80M75 62L79 80" stroke="#241816" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M64 44C64 40 78 40 78 44L79 63H63L64 44Z" fill="#C98536" />
          <path d="M64 46L57 34M78 46L85 33" stroke="#D99B78" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="71" cy="35" r="4.5" fill="#D99B78" />
          <path d="M66 33C66 29 76 29 76 33Z" fill="#681E2D" />
        </g>

        {/* Shehnai / Brass Musician */}
        <g className="baraat-shehnai-player">
          <path d="M107 62L105 80M114 62L117 80" stroke="#241816" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M104 44C104 40 117 40 117 44L118 63H103L104 44Z" fill="#F7EFDF" stroke="#C3A064" strokeWidth="0.8" />
          <circle cx="110.5" cy="35" r="4.5" fill="#D99B78" />
          <path d="M105.5 33C105.5 29 115.5 29 115.5 33Z" fill="#681E2D" />
          {/* Shehnai */}
          <path d="M114 37L129 33L131 36L114 39Z" fill="#C3A064" />
        </g>

        {/* Dhol Player */}
        <g className="baraat-dhol-player">
          <path d="M145 62L143 80M153 62L156 80" stroke="#241816" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M142 44C142 40 156 40 156 44L157 63H141L142 44Z" fill="#681E2D" />
          <circle cx="149" cy="35" r="4.5" fill="#D99B78" />
          <path d="M144 33C144 29 154 29 154 33Z" fill="#C98536" />
          {/* Dhol drum */}
          <rect x="148" y="45" width="15" height="11" rx="2" fill="#C3A064" stroke="#681E2D" strokeWidth="0.9" />
          <path d="M148 48L163 53M148 53L163 48" stroke="#F7EFDF" strokeWidth="0.8" />
          <path className="baraat-dhol-arm" d="M146 46L154 43" stroke="#D99B78" strokeWidth="2.2" strokeLinecap="round" />
        </g>

        {/* Chhatri (Ceremonial Umbrella) Bearer */}
        <g className="baraat-chhatri">
          <path d="M194 62L192 80M201 62L204 80" stroke="#241816" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M191 44C191 40 204 40 204 44L205 63H190L191 44Z" fill="#234637" />
          <circle cx="197.5" cy="35" r="4.5" fill="#D99B78" />
          <path d="M192.5 33C192.5 29 202.5 29 202.5 33Z" fill="#F7EFDF" />
          {/* Umbrella Pole & Scalloped Canopy */}
          <line x1="205" y1="50" x2="212" y2="14" stroke="#C3A064" strokeWidth="1.8" />
          <path d="M190 18C194 8 228 8 234 18C226 16 218 16 212 18C206 16 198 16 190 18Z" fill="#681E2D" stroke="#C3A064" strokeWidth="1" />
        </g>

        {/* Navra (Groom) on Decorated Horse */}
        <g className="baraat-horse-body">
          {/* Tail */}
          <path className="baraat-horse-tail" d="M225 48C215 50 212 62 216 68" stroke="#E8DEC8" strokeWidth="3.5" strokeLinecap="round" />
          {/* Back & Front Legs */}
          <path className="baraat-leg-back" d="M234 62L231 82" stroke="#F7EFDF" strokeWidth="4" strokeLinecap="round" />
          <path d="M241 62L242 82" stroke="#E5D9C3" strokeWidth="3.8" strokeLinecap="round" />
          <path className="baraat-leg-front" d="M273 62L278 82" stroke="#F7EFDF" strokeWidth="4" strokeLinecap="round" />
          <path d="M266 62L265 82" stroke="#E5D9C3" strokeWidth="3.8" strokeLinecap="round" />

          {/* Horse Body */}
          <ellipse cx="254" cy="54" rx="26" ry="12" fill="#F7EFDF" stroke="#D6C7AE" strokeWidth="1" />
          {/* Festive Jhool (Saddlecloth) */}
          <path d="M238 45H268L266 60H240L238 45Z" fill="#681E2D" stroke="#C3A064" strokeWidth="1.2" />
          <path d="M242 56H264" stroke="#C3A064" strokeWidth="1" strokeDasharray="2 2" />

          {/* Horse Neck & Head */}
          <g className="baraat-horse-head">
            <path d="M272 52C276 38 282 28 288 26C294 26 298 31 295 36C291 39 285 40 282 52Z" fill="#F7EFDF" stroke="#D6C7AE" strokeWidth="1" />
            {/* Bridle & Kalgi */}
            <path d="M286 28L293 34" stroke="#C3A064" strokeWidth="1.2" />
            <path d="M287 26L289 20" stroke="#C98536" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          {/* Groom (Navra) — hidden once he dismounts at Mandap */}
          {showGroom && (
            <g className="baraat-groom-torso">
              {/* Sherwani */}
              <path d="M247 26C247 22 261 22 261 26L263 45H245L247 26Z" fill="#F7EFDF" stroke="#C3A064" strokeWidth="1" />
              {/* Stole / Dupatta */}
              <path d="M248 25L259 42" stroke="#681E2D" strokeWidth="2.5" strokeLinecap="round" />
              {/* Neck */}
              <rect x="251.5" y="20" width="5" height="5" fill="#D99B78" />
              {/* Head & Safa (Pheta) */}
              <circle cx="254" cy="15" r="5.2" fill="#D99B78" />
              <path d="M247.5 13C247.5 6 260.5 6 260.5 13Z" fill="#C98536" stroke="#681E2D" strokeWidth="0.9" />
              {/* Kalgi feather */}
              <path d="M254 6L256 -1" stroke="#F7EFDF" strokeWidth="1.6" strokeLinecap="round" />
              {/* Eyes & Smile on Groom */}
              <circle cx="252.2" cy="14.8" r="0.65" fill="#241816" />
              <circle cx="255.8" cy="14.8" r="0.65" fill="#241816" />
              <path d="M252.8 17.4Q254 18.4 255.2 17.4" stroke="#681E2D" strokeWidth="0.8" strokeLinecap="round" />
            </g>
          )}
          {/* Horse Eye & Ear */}
          <circle cx="291" cy="29.5" r="0.9" fill="#241816" />
          <path d="M285 26L286 21L289 25Z" fill="#F7EFDF" stroke="#D6C7AE" strokeWidth="0.8" />
        </g>
      </svg>
    </div>
  );
}
