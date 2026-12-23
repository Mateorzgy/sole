import React from 'react';

/**
 * Hand-drawn thin oval accent circling a keyword,
 * directly inspired by the "rewards" oval in the reference UI.
 */
export const HandCircledWord: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({
  children,
  dark = false,
}) => (
  <span className="relative inline-block px-1.5 mx-0.5 font-semibold">
    <span className="relative z-10">{children}</span>
    <svg
      viewBox="0 0 120 46"
      fill="none"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -inset-x-1.5 -inset-y-1 h-[calc(100%+8px)] w-[calc(100%+12px)]"
      aria-hidden="true"
    >
      <path
        d="M14 25C10 11 42 4 74 6C104 8 117 17 112 29C107 40 72 43 38 40C13 38 4 29 18 16"
        stroke={dark ? '#FAF7EC' : '#3D2218'}
        strokeWidth="1.9"
        strokeLinecap="round"
        opacity="0.72"
      />
    </svg>
  </span>
);

/**
 * Retro rubber-hose standing Solcito mascot (thick espresso ink on cream),
 * echoing the cheerful cartoon coffee mug on the onboarding reference screen.
 */
export const SolcitoWelcome: React.FC<{ className?: string }> = ({ className = 'w-56 h-56' }) => (
  <svg viewBox="0 0 240 240" fill="none" className={className} aria-label="Solcito retro con lentes">
    {/* Subtle warm cream shadow puddle */}
    <ellipse cx="118" cy="216" rx="56" ry="10" fill="#E6DEC5" />

    {/* Retro wavy sun rays around the body */}
    <g stroke="#3D2218" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      {/* Top rays */}
      <path d="M118 22L118 39" />
      <path d="M146 28L139 43" />
      <path d="M90 28L97 43" />
      <path d="M64 46L76 58" />
      <path d="M172 46L160 58" />
      {/* Side rays */}
      <path d="M47 75L63 81" />
      <path d="M189 75L173 81" />
      <path d="M44 108L60 107" />
      <path d="M192 108L176 107" />
      <path d="M55 139L69 131" />
      <path d="M181 139L167 131" />
    </g>

    {/* Little sparkle ticks around rays */}
    <g stroke="#3D2218" strokeWidth="2.5" strokeLinecap="round">
      <path d="M44 48L51 51" />
      <path d="M192 43L187 49" />
      <path d="M198 92L206 90" />
    </g>

    {/* Rubber-hose Left Arm (hand on hip) */}
    <path
      d="M72 118C49 124 44 148 64 156C72 159 80 154 83 148"
      stroke="#3D2218"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Left white retro glove */}
    <path
      d="M75 144C84 141 90 149 85 157C81 163 71 161 68 154C66 149 70 145 75 144Z"
      fill="#FFFDF6"
      stroke="#3D2218"
      strokeWidth="3.5"
    />

    {/* Rubber-hose Right Arm (pointing cheerfully like the reference mug!) */}
    <path
      d="M166 112C186 106 196 95 204 89"
      stroke="#3D2218"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Pointing white cartoon glove */}
    <g transform="translate(194 74) rotate(-14)">
      <path
        d="M4 17C1 11 6 5 13 6L26 3C30 2 33 6 31 10C29 13 24 14 19 15C24 17 24 23 18 24C14 25 8 24 4 17Z"
        fill="#FFFDF6"
        stroke="#3D2218"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <path d="M9 13L15 12" stroke="#3D2218" strokeWidth="2.2" strokeLinecap="round" />
    </g>

    {/* Rubber-hose Legs */}
    <path
      d="M101 153C96 173 91 186 88 201"
      stroke="#3D2218"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M135 153C141 171 149 183 157 195"
      stroke="#3D2218"
      strokeWidth="6"
      strokeLinecap="round"
    />

    {/* Retro Cartoon Shoes */}
    <path
      d="M70 202C70 194 84 192 93 195C99 197 101 205 97 209C91 214 70 212 70 202Z"
      fill="#FFFDF6"
      stroke="#3D2218"
      strokeWidth="3.8"
      strokeLinejoin="round"
    />
    <path
      d="M148 197C151 190 164 188 173 193C180 197 180 206 173 209C164 212 145 207 148 197Z"
      fill="#3D2218"
      stroke="#3D2218"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    <path d="M161 196C166 196 170 199 170 201" stroke="#FAF7EC" strokeWidth="2.4" strokeLinecap="round" />

    {/* Main Sun Body */}
    <circle cx="118" cy="102" r="54" fill="#FFFDF6" stroke="#3D2218" strokeWidth="4.4" />
    {/* Inner warm subtle retro rim */}
    <circle cx="118" cy="102" r="46" fill="#FAF7EC" stroke="#E4DCBF" strokeWidth="2" strokeDasharray="5 5" />

    {/* Cool Retro Sunglasses */}
    <g>
      <path d="M77 91H159" stroke="#3D2218" strokeWidth="4" strokeLinecap="round" />
      {/* Left Lens */}
      <rect x="81" y="84" width="32" height="24" rx="9" fill="#3D2218" />
      <path d="M89 91L97 91" stroke="#FAF7EC" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M88 97L92 97" stroke="#FAF7EC" strokeWidth="2.4" strokeLinecap="round" />
      {/* Right Lens */}
      <rect x="123" y="84" width="32" height="24" rx="9" fill="#3D2218" />
      <path d="M131 91L139 91" stroke="#FAF7EC" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M130 97L134 97" stroke="#FAF7EC" strokeWidth="2.4" strokeLinecap="round" />
    </g>

    {/* Little cute rosy-sand cheeks */}
    <ellipse cx="84" cy="117" rx="7" ry="4" fill="#E8D8B8" />
    <ellipse cx="152" cy="117" rx="7" ry="4" fill="#E8D8B8" />

    {/* Big Retro Cartoon Grin */}
    <path
      d="M99 119C104 134 132 134 137 119C126 123 110 123 99 119Z"
      fill="#3D2218"
      stroke="#3D2218"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    {/* Tongue highlight */}
    <path d="M111 128C115 124 122 124 125 128" stroke="#FAF7EC" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

/**
 * Dynamic cream-on-espresso running Solcito carrying SPF,
 * mirroring the running cream cartoon inside the dark brown "Special Offers" hero card!
 */
export const SolcitoBanner: React.FC<{ className?: string }> = ({ className = 'w-32 h-32' }) => (
  <svg viewBox="0 0 180 170" fill="none" className={className} aria-label="Solcito en acción">
    {/* Speed lines */}
    <g stroke="#FAF7EC" strokeWidth="2.6" strokeLinecap="round" opacity="0.55">
      <path d="M16 58H36" />
      <path d="M10 74H28" />
      <path d="M22 118H44" />
    </g>

    {/* Sun rays in warm cream */}
    <g stroke="#FAF7EC" strokeWidth="3.5" strokeLinecap="round">
      <path d="M103 18L106 31" />
      <path d="M128 24L123 36" />
      <path d="M77 26L84 37" />
      <path d="M148 42L138 50" />
      <path d="M156 68L144 70" />
      <path d="M62 46L72 53" />
    </g>

    {/* Striding rubber-hose legs */}
    <path
      d="M92 108C80 124 65 130 48 128"
      stroke="#FAF7EC"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M112 108C124 123 134 134 146 142"
      stroke="#FAF7EC"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Cream retro sneakers */}
    <path
      d="M35 121C40 116 52 120 53 128C54 134 45 137 38 134C32 131 31 125 35 121Z"
      fill="#FAF7EC"
      stroke="#3D2218"
      strokeWidth="2.5"
    />
    <path
      d="M141 140C147 134 159 138 162 145C164 151 155 154 146 151C140 148 138 143 141 140Z"
      fill="#FAF7EC"
      stroke="#3D2218"
      strokeWidth="2.5"
    />

    {/* Trailing arm */}
    <path d="M70 84C54 88 45 84 38 78" stroke="#FAF7EC" strokeWidth="5.5" strokeLinecap="round" />
    <circle cx="36" cy="76" r="7" fill="#FAF7EC" stroke="#3D2218" strokeWidth="2.2" />

    {/* Front arm holding retro SPF bottle */}
    <path d="M132 84C146 86 154 80 158 72" stroke="#FAF7EC" strokeWidth="5.5" strokeLinecap="round" />
    <g transform="translate(151 44) rotate(14)">
      <rect x="0" y="9" width="19" height="27" rx="5" fill="#FAF7EC" stroke="#3D2218" strokeWidth="2.4" />
      <rect x="5" y="2" width="9" height="8" rx="2" fill="#E8D8B8" stroke="#3D2218" strokeWidth="2.2" />
      <text x="9.5" y="26" textAnchor="middle" fill="#3D2218" fontSize="7.5" fontWeight="800">
        SPF
      </text>
    </g>

    {/* Sun face body */}
    <circle cx="102" cy="74" r="36" fill="#FAF7EC" stroke="#3D2218" strokeWidth="3.5" />

    {/* Retro Sunglasses */}
    <rect x="77" y="61" width="22" height="16" rx="6" fill="#3D2218" />
    <rect x="105" y="61" width="22" height="16" rx="6" fill="#3D2218" />
    <path d="M72 67H131" stroke="#3D2218" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M83 66H89M111 66H117" stroke="#FAF7EC" strokeWidth="2.2" strokeLinecap="round" />

    {/* Happy smile */}
    <path
      d="M89 85C95 96 111 96 117 85"
      stroke="#3D2218"
      strokeWidth="3.4"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Relaxing Solcito lounging with shades (for empty Timer / Diary states,
 * mirroring the "No Coffee Yet" minimalist retro line art).
 */
export const SolcitoRelax: React.FC<{ className?: string }> = ({ className = 'w-40 h-32' }) => (
  <svg viewBox="0 0 200 150" fill="none" className={className} aria-label="Solcito descansando">
    {/* Beach towel */}
    <path
      d="M24 114L176 114L164 134L36 134Z"
      fill="#EFE9D5"
      stroke="#3D2218"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
    <path d="M46 114L40 134M154 114L160 134" stroke="#3D2218" strokeWidth="2.2" strokeDasharray="4 4" />

    {/* Mini umbrella behind */}
    <path d="M138 114L148 46" stroke="#3D2218" strokeWidth="3.2" strokeLinecap="round" />
    <path
      d="M112 52C122 28 164 26 178 52Z"
      fill="#3D2218"
      stroke="#3D2218"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M132 51C137 36 146 33 148 33C152 35 158 42 159 51" stroke="#FAF7EC" strokeWidth="2.2" />

    {/* Lounging Solcito */}
    <g stroke="#3D2218" strokeWidth="3.2" strokeLinecap="round">
      <path d="M84 36V46" />
      <path d="M58 46L65 53" />
      <path d="M110 46L103 53" />
      <path d="M46 72H56" />
    </g>
    <circle cx="84" cy="78" r="30" fill="#FFFDF6" stroke="#3D2218" strokeWidth="3.6" />
    {/* Shades */}
    <rect x="64" y="68" width="17" height="12" rx="5" fill="#3D2218" />
    <rect x="86" y="68" width="17" height="12" rx="5" fill="#3D2218" />
    <path d="M60 73H107" stroke="#3D2218" strokeWidth="2.8" />
    <path d="M69 72H73M91 72H95" stroke="#FAF7EC" strokeWidth="1.8" strokeLinecap="round" />
    {/* Relaxed smile */}
    <path d="M75 89C80 95 89 95 94 89" stroke="#3D2218" strokeWidth="2.8" strokeLinecap="round" />
    {/* Crossed feet resting */}
    <path d="M108 101C121 103 128 108 134 113" stroke="#3D2218" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M59 101C52 104 49 108 48 113" stroke="#3D2218" strokeWidth="4.5" strokeLinecap="round" />
  </svg>
);

/** Compact retro sun emblem for logo & mini badges */
export const SolcitoMini: React.FC<{ className?: string; inverted?: boolean }> = ({
  className = 'w-7 h-7',
  inverted = false,
}) => {
  const stroke = inverted ? '#FAF7EC' : '#3D2218';
  const fill = inverted ? '#3D2218' : '#FFFDF6';
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <g stroke={stroke} strokeWidth="2.6" strokeLinecap="round">
        <path d="M24 4V9M24 39V44M4 24H9M39 24H44M9.8 9.8L13.4 13.4M34.6 34.6L38.2 38.2M38.2 9.8L34.6 13.4M13.4 34.6L9.8 38.2" />
      </g>
      <circle cx="24" cy="24" r="12" fill={fill} stroke={stroke} strokeWidth="2.8" />
      <rect x="16.5" y="20" width="6.5" height="4.8" rx="2" fill={stroke} />
      <rect x="25" y="20" width="6.5" height="4.8" rx="2" fill={stroke} />
      <path d="M15 22H33" stroke={stroke} strokeWidth="1.8" />
      <path d="M20 29C22 31.5 26 31.5 28 29" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
};
