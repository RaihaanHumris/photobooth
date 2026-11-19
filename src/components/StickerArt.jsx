import { STICKER_PACKS } from '../data/boothPresets';

export function StickerArt({ sticker }) {
  if (sticker.type === 'custom-text') {
    const fontMap = {
      sans: 'font-sans font-extrabold tracking-tight',
      serif: 'font-serif italic font-bold',
      mono: 'font-mono font-bold tracking-wider',
    };
    return (
      <div
        className={`px-2.5 py-1 rounded-md border-2 border-[#141416] shadow-[2px_2px_0px_#141416] whitespace-nowrap select-none leading-none ${fontMap[sticker.fontStyle || 'sans']}`}
        style={{
          backgroundColor: sticker.bg || '#ffffff',
          color: sticker.color || '#141416',
          fontSize: `${Math.max(11, Math.round((sticker.size || 64) * 0.22))}px`,
        }}
      >
        {sticker.text || 'SNAPPOP!'}
      </div>
    );
  }

  const preset = STICKER_PACKS.find((item) => item.id === sticker.presetId);
  if (preset?.type === 'stamp') {
    return (
      <div
        className="px-2.5 py-1 rounded-md border-2 border-[#141416] shadow-[2px_2px_0px_#141416] font-extrabold tracking-wide whitespace-nowrap select-none leading-none"
        style={{
          backgroundColor: preset.bg,
          color: preset.color,
          fontSize: `${Math.max(10, Math.round((sticker.size || preset.defaultSize) * 0.16))}px`,
        }}
      >
        {preset.label}
      </div>
    );
  }

  const size = sticker.size || preset?.defaultSize || 54;

  switch (sticker.presetId) {
    case 'kiss-mark':
      return (
        <svg width={size} height={size * 0.68} viewBox="0 0 80 54" fill="none" className="drop-shadow-sm">
          <path
            d="M10 27C18 16 28 13 36 20C39 22.5 41 22.5 44 20C52 13 62 16 70 27C60 29 50 26 40 27C30 26 20 29 10 27Z"
            fill="#9F1239"
            stroke="#FFF1F2"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M13 30C22 44 33 48 40 44C47 48 58 44 67 30C57 33 47 32 40 31C33 32 23 33 13 30Z"
            fill="#881337"
            stroke="#FFF1F2"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M26 22C29 24 31 24 33 23M47 23C49 24 51 24 54 22M29 37C35 40 45 40 51 37" stroke="#FDA4AF" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'wax-seal':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <path
            d="M32 6C38 5 44 8 49 12C54 16 58 23 57 31C58 38 54 46 49 51C43 56 36 58 29 57C22 57 14 54 10 48C6 42 5 34 7 27C8 19 13 13 20 9C24 7 28 6 32 6Z"
            fill="#7F1D1D"
            stroke="#450A0A"
            strokeWidth="2"
          />
          <circle cx="32" cy="32" r="17" fill="#991B1B" stroke="#FCA5A5" strokeWidth="1.3" strokeOpacity="0.55" />
          <path
            d="M32 40C32 40 23 34 23 28C23 25 25.5 23 28 23C29.8 23 31.2 24 32 25.5C32.8 24 34.2 23 36 23C38.5 23 41 25 41 28C41 34 32 40 32 40Z"
            fill="#7F1D1D"
            stroke="#FECACA"
            strokeWidth="1.4"
            strokeOpacity="0.75"
          />
        </svg>
      );

    case 'safety-heart':
      return (
        <svg width={size} height={size * 0.88} viewBox="0 0 76 66" fill="none" className="drop-shadow-sm">
          <path
            d="M36 55L20 42C11 35 10 22 18 16C24 11 32 14 36 20L34 36L38 41L36 55Z"
            fill="#B91C1C"
            stroke="#FEF2F2"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M40 55L56 42C65 35 66 22 58 16C52 11 44 14 40 20L38 36L42 41L40 55Z"
            fill="#DC2626"
            stroke="#FEF2F2"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M10 34H62" stroke="#D4D4D8" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="57" y="29" width="11" height="10" rx="5" fill="none" stroke="#E4E4E7" strokeWidth="2.5" />
          <circle cx="11" cy="34" r="3.5" fill="#71717A" stroke="#E4E4E7" strokeWidth="1.5" />
        </svg>
      );

    case 'vintage-stamp':
      return (
        <svg width={size} height={size * 0.85} viewBox="0 0 74 62" fill="none" className="drop-shadow-sm">
          <rect x="4" y="4" width="66" height="54" rx="2" fill="#FDE68A" stroke="#991B1B" strokeWidth="2" strokeDasharray="3 3" />
          <rect x="9" y="9" width="56" height="44" fill="#FEF3C7" stroke="#991B1B" strokeWidth="1.2" />
          <path
            d="M37 42C37 42 23 33 23 24C23 19.5 26.5 16 31 16C33.8 16 36 17.6 37 19.8C38 17.6 40.2 16 43 16C47.5 16 51 19.5 51 24C51 33 37 42 37 42Z"
            fill="#BE123C"
          />
          <text x="14" y="49" fill="#991B1B" fontSize="8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            20
          </text>
          <text x="49" y="49" fill="#991B1B" fontSize="8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            26
          </text>
        </svg>
      );

    case 'antique-clock':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <circle cx="32" cy="32" r="25" fill="#7F1D1D" stroke="#450A0A" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="16" fill="#F5EBDC" stroke="#450A0A" strokeWidth="1.5" />
          <path d="M32 9V14M32 50V55M9 32H14M50 32H55" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
          <path d="M32 32V21M32 32L40 36" stroke="#18181B" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="32" r="2.2" fill="#991B1B" />
        </svg>
      );

    case 'ribbon-pink':
      return (
        <svg width={size} height={size * 0.72} viewBox="0 0 80 58" fill="none" className="drop-shadow-sm">
          <path d="M40 28C28 12 10 10 8 22C6 33 22 36 40 28Z" fill="#FF8FAB" stroke="#141416" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M40 28C52 12 70 10 72 22C74 33 58 36 40 28Z" fill="#FF8FAB" stroke="#141416" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M36 31L22 52L30 48L38 34" fill="#FB6F92" stroke="#141416" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M44 31L58 52L50 48L42 34" fill="#FB6F92" stroke="#141416" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="40" cy="28" r="6" fill="#FFE5EC" stroke="#141416" strokeWidth="2.5" />
        </svg>
      );

    case 'blush-heart':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <path
            d="M32 54C32 54 8 39 8 22C8 14.5 14 9 21 9C25.8 9 29.8 11.7 32 15.6C34.2 11.7 38.2 9 43 9C50 9 56 14.5 56 22C56 39 32 54 32 54Z"
            fill="#FF5D8F"
            stroke="#141416"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <ellipse cx="22" cy="25" rx="4" ry="2.2" fill="#FFC2D1" />
          <ellipse cx="42" cy="25" rx="4" ry="2.2" fill="#FFC2D1" />
          <circle cx="25" cy="21" r="2" fill="#141416" />
          <circle cx="39" cy="21" r="2" fill="#141416" />
          <path d="M29 25C30.5 27 33.5 27 35 25" stroke="#141416" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'cat-ears':
      return (
        <svg width={size} height={size * 0.45} viewBox="0 0 100 45" fill="none" className="drop-shadow-sm">
          <path d="M8 40L18 6L40 34Z" fill="#141416" stroke="#141416" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M15 35L20 15L33 32Z" fill="#FF8FAB" />
          <path d="M92 40L82 6L60 34Z" fill="#141416" stroke="#141416" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M85 35L80 15L67 32Z" fill="#FF8FAB" />
        </svg>
      );

    case 'bunny-ears':
      return (
        <svg width={size} height={size * 0.65} viewBox="0 0 96 62" fill="none" className="drop-shadow-sm">
          <ellipse cx="28" cy="31" rx="11" ry="25" transform="rotate(-10 28 31)" fill="#FFFFFF" stroke="#141416" strokeWidth="2.5" />
          <ellipse cx="28" cy="32" rx="5.5" ry="16" transform="rotate(-10 28 32)" fill="#FFB3C6" />
          <ellipse cx="68" cy="31" rx="11" ry="25" transform="rotate(10 68 31)" fill="#FFFFFF" stroke="#141416" strokeWidth="2.5" />
          <ellipse cx="68" cy="32" rx="5.5" ry="16" transform="rotate(10 68 32)" fill="#FFB3C6" />
        </svg>
      );

    case 'daisy-flower':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="32"
              cy="14"
              rx="6.5"
              ry="10"
              fill="#FFFFFF"
              stroke="#141416"
              strokeWidth="2"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="10" fill="#FFE169" stroke="#141416" strokeWidth="2.2" />
          <circle cx="29" cy="31" r="1.4" fill="#141416" />
          <circle cx="35" cy="31" r="1.4" fill="#141416" />
          <path d="M29.5 34.5C31 36 33 36 34.5 34.5" stroke="#141416" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'cherry-pair':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <path d="M22 40C24 26 32 16 40 12C38 22 42 30 44 40" stroke="#2D6A4F" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M40 12C48 10 53 14 50 20C44 21 40 17 40 12Z" fill="#74C69D" stroke="#141416" strokeWidth="2" />
          <circle cx="20" cy="45" r="10" fill="#E11D48" stroke="#141416" strokeWidth="2.5" />
          <circle cx="44" cy="46" r="10" fill="#E11D48" stroke="#141416" strokeWidth="2.5" />
          <circle cx="17" cy="41" r="2.2" fill="#FDA4AF" />
          <circle cx="41" cy="42" r="2.2" fill="#FDA4AF" />
        </svg>
      );

    case 'teddy-bear':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <circle cx="17" cy="18" r="8" fill="#D4A373" stroke="#141416" strokeWidth="2.5" />
          <circle cx="47" cy="18" r="8" fill="#D4A373" stroke="#141416" strokeWidth="2.5" />
          <circle cx="17" cy="18" r="4" fill="#FAEDCD" />
          <circle cx="47" cy="18" r="4" fill="#FAEDCD" />
          <circle cx="32" cy="35" r="20" fill="#D4A373" stroke="#141416" strokeWidth="2.5" />
          <ellipse cx="32" cy="39" rx="8" ry="6.5" fill="#FAEDCD" />
          <ellipse cx="32" cy="36.5" rx="3" ry="2" fill="#141416" />
          <circle cx="24" cy="31" r="2.2" fill="#141416" />
          <circle cx="40" cy="31" r="2.2" fill="#141416" />
          <ellipse cx="19" cy="37" rx="3.2" ry="1.8" fill="#FF8FAB" opacity="0.7" />
          <ellipse cx="45" cy="37" rx="3.2" ry="1.8" fill="#FF8FAB" opacity="0.7" />
        </svg>
      );

    case 'cloud-happy':
      return (
        <svg width={size} height={size * 0.72} viewBox="0 0 80 58" fill="none" className="drop-shadow-sm">
          <path
            d="M20 46H60C67 46 72 41 72 34C72 28 67.5 23 61.5 22.2C59.5 13 51.5 7 42 7C33.5 7 26.2 12.2 23.2 19.6C15.6 20.5 10 26.8 10 34.5C10 40.8 14.5 46 20 46Z"
            fill="#FFFFFF"
            stroke="#141416"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="33" cy="29" r="2" fill="#141416" />
          <circle cx="49" cy="29" r="2" fill="#141416" />
          <path d="M37 33.5C39 36 43 36 45 33.5" stroke="#141416" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="28" cy="33" rx="3" ry="1.6" fill="#FFB3C6" />
          <ellipse cx="54" cy="33" rx="3" ry="1.6" fill="#FFB3C6" />
        </svg>
      );

    case 'chrome-star':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <defs>
            <linearGradient id="y2kStarGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A5ECEA" />
              <stop offset="50%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#C4B5FD" />
            </linearGradient>
          </defs>
          <path
            d="M32 4L38.5 25.5L60 32L38.5 38.5L32 60L25.5 38.5L4 32L25.5 25.5L32 4Z"
            fill="url(#y2kStarGrad)"
            stroke="#141416"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'pixel-heart':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <path
            d="M16 14H26V18H30V22H34V18H38V14H48V18H52V30H48V36H42V42H36V48H28V42H22V36H16V30H12V18H16V14Z"
            fill="#F43F5E"
            stroke="#141416"
            strokeWidth="2.5"
          />
          <rect x="18" y="20" width="5" height="5" fill="#FFE4E6" />
        </svg>
      );

    case 'butterfly-y2k':
      return (
        <svg width={size} height={size * 0.85} viewBox="0 0 72 60" fill="none" className="drop-shadow-sm">
          <path d="M35 28C22 10 6 10 8 24C10 34 24 36 35 32Z" fill="#A5ECEA" stroke="#141416" strokeWidth="2.4" />
          <path d="M37 28C50 10 66 10 64 24C62 34 48 36 37 32Z" fill="#A5ECEA" stroke="#141416" strokeWidth="2.4" />
          <path d="M35 33C22 36 12 48 20 53C27 57 34 44 35 35Z" fill="#C4B5FD" stroke="#141416" strokeWidth="2.4" />
          <path d="M37 33C50 36 60 48 52 53C45 57 38 44 37 35Z" fill="#C4B5FD" stroke="#141416" strokeWidth="2.4" />
          <rect x="34" y="18" width="4" height="24" rx="2" fill="#141416" />
        </svg>
      );

    case 'smiley-acid':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <circle cx="32" cy="32" r="24" fill="#FFE169" stroke="#141416" strokeWidth="2.6" />
          <ellipse cx="24" cy="25" rx="2.5" ry="4.5" fill="#141416" />
          <ellipse cx="40" cy="25" rx="2.5" ry="4.5" fill="#141416" />
          <path d="M20 35C22 44 42 44 44 35" stroke="#141416" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'sparkle-trio':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <path d="M26 10L29.5 22.5L42 26L29.5 29.5L26 42L22.5 29.5L10 26L22.5 22.5L26 10Z" fill="#FFE169" stroke="#141416" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M47 36L49 43L56 45L49 47L47 54L45 47L38 45L45 43L47 36Z" fill="#A5ECEA" stroke="#141416" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="48" cy="18" r="4" fill="#FF8FAB" stroke="#141416" strokeWidth="2" />
        </svg>
      );

    case 'cd-disc':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <defs>
            <linearGradient id="cdGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="45%" stopColor="#F5D0FE" />
              <stop offset="100%" stopColor="#BBF7D0" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="24" fill="url(#cdGrad)" stroke="#141416" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="9" fill="#FFFFFF" stroke="#141416" strokeWidth="2" />
          <circle cx="32" cy="32" r="4" fill="#141416" />
          <path d="M18 16L27 25M46 48L37 39" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
        </svg>
      );

    case 'sunglasses':
      return (
        <svg width={size} height={size * 0.42} viewBox="0 0 104 44" fill="none" className="drop-shadow-sm">
          <rect x="6" y="8" width="38" height="26" rx="8" fill="#141416" stroke="#141416" strokeWidth="2.5" />
          <rect x="60" y="8" width="38" height="26" rx="8" fill="#141416" stroke="#141416" strokeWidth="2.5" />
          <path d="M44 16H60" stroke="#141416" strokeWidth="4" strokeLinecap="round" />
          <path d="M14 15L22 25M22 14L27 20" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          <path d="M68 15L76 25M76 14L81 20" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'lightning':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <path d="M36 6L14 35H30L25 58L50 28H33L36 6Z" fill="#FFE169" stroke="#141416" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );

    case 'spider-web':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <path d="M8 8L56 56M56 8L8 56M32 4V60M4 32H60" stroke="#18181b" strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="32" r="10" stroke="#18181b" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="20" stroke="#18181b" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="28" stroke="#18181b" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="4" fill="#dc2626" stroke="#18181b" strokeWidth="1.8" />
        </svg>
      );

    case 'comic-pow':
      return (
        <svg width={size} height={size * 0.78} viewBox="0 0 84 66" fill="none" className="drop-shadow-sm">
          <path
            d="M42 4L50 18L68 10L62 27L80 33L63 43L71 58L52 52L43 63L35 50L16 58L22 41L5 34L22 25L13 10L32 17L42 4Z"
            fill="#fde047"
            stroke="#18181b"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <text
            x="42"
            y="38"
            textAnchor="middle"
            fill="#dc2626"
            fontSize="13"
            fontWeight="800"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            SNAP!
          </text>
        </svg>
      );

    case 'washi-tape':
      return (
        <svg width={size} height={size * 0.34} viewBox="0 0 100 34" fill="none" className="drop-shadow-xs">
          <path
            d="M4 6L96 4L93 12L97 20L94 29L6 30L9 21L3 14L4 6Z"
            fill="#A5ECEA"
            fillOpacity="0.88"
            stroke="#141416"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M18 6L12 29M34 6L28 29M50 5L44 29M66 5L60 29M82 5L76 29" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.65" />
        </svg>
      );

    case 'crown-doodle':
      return (
        <svg width={size} height={size * 0.78} viewBox="0 0 72 56" fill="none" className="drop-shadow-sm">
          <path
            d="M10 44L6 16L23 28L36 10L49 28L66 16L62 44H10Z"
            fill="#FFE169"
            stroke="#141416"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <circle cx="6" cy="14" r="3" fill="#FF8FAB" stroke="#141416" strokeWidth="1.8" />
          <circle cx="36" cy="8" r="3.5" fill="#A5ECEA" stroke="#141416" strokeWidth="1.8" />
          <circle cx="66" cy="14" r="3" fill="#FF8FAB" stroke="#141416" strokeWidth="1.8" />
        </svg>
      );

    case 'star-burst':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <path
            d="M32 4L38 15L50 10L48 22L60 28L50 36L56 48L44 48L40 60L32 51L24 60L20 48L8 48L14 36L4 28L16 22L14 10L26 15L32 4Z"
            fill="#C8F6AA"
            stroke="#141416"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <text x="32" y="36" textAnchor="middle" fill="#141416" fontSize="11" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            NEW
          </text>
        </svg>
      );

    case 'arrow-doodle':
      return (
        <svg width={size} height={size * 0.65} viewBox="0 0 80 52" fill="none">
          <path d="M8 38C22 44 36 28 32 18C28 8 18 14 23 24C29 36 52 34 68 18" stroke="#E11D48" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M56 16L70 16L67 30" stroke="#E11D48" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'coffee-cup':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <path d="M20 14L23 56H41L44 14H20Z" fill="#FAF6EE" stroke="#3F2E21" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M21 30H43L41.5 52H22.5L21 30Z" fill="#A3B18A" opacity="0.85" />
          <path d="M18 14H46L44 19H20L18 14Z" fill="#EFE8DC" stroke="#3F2E21" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M36 6L33 26" stroke="#3F2E21" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="32" cy="39" r="4.5" fill="#FAF6EE" stroke="#3F2E21" strokeWidth="1.8" />
        </svg>
      );

    case 'strawberry':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <path
            d="M32 54C22 50 14 36 16 24C18 17 24 15 32 15C40 15 46 17 48 24C50 36 42 50 32 54Z"
            fill="#FB7185"
            stroke="#881337"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M22 16C25 10 30 9 32 14C34 9 39 10 42 16C38 19 26 19 22 16Z" fill="#4ADE80" stroke="#14532D" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="25" cy="27" r="1.4" fill="#FFF1F2" />
          <circle cx="33" cy="25" r="1.4" fill="#FFF1F2" />
          <circle cx="39" cy="29" r="1.4" fill="#FFF1F2" />
          <circle cx="28" cy="36" r="1.4" fill="#FFF1F2" />
          <circle cx="36" cy="38" r="1.4" fill="#FFF1F2" />
          <circle cx="32" cy="45" r="1.4" fill="#FFF1F2" />
        </svg>
      );

    case 'barcode-mini':
      return (
        <svg width={size} height={size * 0.45} viewBox="0 0 96 42" fill="none" className="drop-shadow-xs">
          <rect x="2" y="2" width="92" height="38" rx="3" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
          <path
            d="M10 8V28M15 8V28M18 8V28M24 8V28M29 8V28M34 8V28M37 8V28M44 8V28M48 8V28M52 8V28M59 8V28M63 8V28M68 8V28M74 8V28M80 8V28M85 8V28"
            stroke="#18181B"
            strokeWidth="2.2"
          />
          <text x="48" y="36" textAnchor="middle" fill="#18181B" fontSize="6.5" fontFamily="IBM Plex Mono, monospace">
            SNAPPOP-0419
          </text>
        </svg>
      );

    case 'vip-pass':
      return (
        <svg width={size} height={size * 0.62} viewBox="0 0 92 56" fill="none" className="drop-shadow-sm">
          <rect x="3" y="4" width="86" height="48" rx="6" fill="#18181B" stroke="#F472B6" strokeWidth="2.5" />
          <rect x="9" y="10" width="74" height="36" rx="3" stroke="#F472B6" strokeWidth="1" strokeDasharray="3 3" />
          <text x="46" y="30" textAnchor="middle" fill="#FDE047" fontSize="14" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
            VIP PASS
          </text>
          <text x="46" y="41" textAnchor="middle" fill="#FBCFE8" fontSize="7" fontFamily="IBM Plex Mono, monospace">
            ALL ACCESS · 2026
          </text>
        </svg>
      );

    case 'penco-clip':
      return (
        <svg width={size} height={size * 0.72} viewBox="0 0 100 72" fill="none" className="drop-shadow-md">
          <path
            d="M36 8C36 4.7 38.7 2 42 2H58C61.3 2 64 4.7 64 8V34L88 38C92.4 38.7 96 42.5 96 47V64C96 66.2 94.2 68 92 68H8C5.8 68 4 66.2 4 64V47C4 42.5 7.6 38.7 12 38L36 34V8Z"
            fill="#5C3A28"
            stroke="#2B1A10"
            strokeWidth="2.5"
          />
          <circle cx="50" cy="12" r="4" fill="#2B1A10" stroke="#A8896C" strokeWidth="1.5" />
          <rect x="12" y="44" width="76" height="18" rx="3" fill="#4A2C1D" stroke="#D6C5B3" strokeWidth="1.2" strokeOpacity="0.6" />
          <polygon points="50,46 62,53 50,60 38,53" fill="none" stroke="#F5EBE0" strokeWidth="1.5" />
          <text x="50" y="55.5" textAnchor="middle" fill="#F5EBE0" fontSize="6.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
            CLAMPY
          </text>
        </svg>
      );

    case 'dried-orange':
      return (
        <svg width={size} height={size * 0.82} viewBox="0 0 84 68" fill="none" className="drop-shadow-sm">
          {/* Back orange slice */}
          <circle cx="52" cy="30" r="24" fill="#F5EBE0" stroke="#9A3412" strokeWidth="2.5" />
          <circle cx="52" cy="30" r="20" fill="#EA580C" />
          <path d="M52 10V50M32 30H72M38 16L66 44M66 16L38 44" stroke="#FDE68A" strokeWidth="1.8" />
          {/* Front orange slice */}
          <circle cx="30" cy="38" r="24" fill="#FEF3C7" stroke="#7C2D12" strokeWidth="2.5" />
          <circle cx="30" cy="38" r="20" fill="#C2410C" />
          <path d="M30 18V58M10 38H50M16 24L44 52M44 24L16 52" stroke="#FEF3C7" strokeWidth="2" />
          <circle cx="30" cy="38" r="3.5" fill="#FEF3C7" />
        </svg>
      );

    case 'heart-apple':
      return (
        <svg width={size} height={size} viewBox="0 0 68 68" fill="none" className="drop-shadow-sm">
          <path d="M34 14C34 9 37 5 41 4" stroke="#4A2C1D" strokeWidth="3" strokeLinecap="round" />
          <path
            d="M34 17C26 12 12 15 10 29C8 43 18 58 28 60C31 60.5 33 59 34 59C35 59 37 60.5 40 60C50 58 60 43 58 29C56 15 42 12 34 17Z"
            fill="#881337"
            stroke="#3B0714"
            strokeWidth="2.4"
          />
          {/* Carved cream apple flesh heart */}
          <path
            d="M34 49C34 49 21 40 21 31C21 26.5 24.5 23.5 28.5 23.5C31 23.5 33 25 34 27C35 25 37 23.5 39.5 23.5C43.5 23.5 47 26.5 47 31C47 40 34 49 34 49Z"
            fill="#FEF3C7"
            stroke="#D97706"
            strokeWidth="1.6"
          />
        </svg>
      );

    case 'love-envelope':
      return (
        <svg width={size} height={size * 0.72} viewBox="0 0 84 60" fill="none" className="drop-shadow-sm">
          <rect x="4" y="6" width="76" height="48" rx="4" fill="#F5EBE0" stroke="#785E49" strokeWidth="2.2" />
          <path d="M5 8L42 34L79 8" stroke="#A89078" strokeWidth="2" strokeLinejoin="round" />
          <path d="M5 52L30 30M79 52L54 30" stroke="#C5B4A0" strokeWidth="1.6" />
          <path
            d="M42 40C42 40 32 33 32 27C32 24 34.5 22 37.5 22C39.5 22 41 23.2 42 24.8C43 23.2 44.5 22 46.5 22C49.5 22 52 24 52 27C52 33 42 40 42 40Z"
            fill="#C2410C"
            stroke="#7C2D12"
            strokeWidth="1.5"
          />
        </svg>
      );

    case 'ticket-anywhere':
      return (
        <svg width={size} height={size * 0.56} viewBox="0 0 96 54" fill="none" className="drop-shadow-sm">
          <rect x="3" y="4" width="90" height="46" rx="3" fill="#D6C7B2" stroke="#4A3B2C" strokeWidth="2.2" />
          <rect x="8" y="9" width="80" height="36" stroke="#4A3B2C" strokeWidth="1.2" />
          <line x1="72" y1="9" x2="72" y2="45" stroke="#4A3B2C" strokeWidth="1.2" strokeDasharray="3 2" />
          <text x="40" y="25" textAnchor="middle" fill="#2B1A10" fontSize="9.5" fontWeight="700" fontFamily="Fraunces, Georgia, serif">
            Ticket To
          </text>
          <text x="40" y="36" textAnchor="middle" fill="#2B1A10" fontSize="9.5" fontWeight="700" fontFamily="Fraunces, Georgia, serif">
            Anywhere
          </text>
          <text x="80" y="29" textAnchor="middle" fill="#2B1A10" fontSize="6.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace" transform="rotate(90 80 27)">
            146017
          </text>
        </svg>
      );

    case 'vintage-button':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-sm">
          <circle cx="32" cy="32" r="25" fill="#4A3728" stroke="#23170F" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="19" fill="#3B2A1E" stroke="#785E49" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="26" cy="26" r="2.8" fill="#1C130C" />
          <circle cx="38" cy="26" r="2.8" fill="#1C130C" />
          <circle cx="26" cy="38" r="2.8" fill="#1C130C" />
          <circle cx="38" cy="38" r="2.8" fill="#1C130C" />
          <path d="M26 26L38 38M38 26L26 38" stroke="#D6C7B2" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    default:
      return null;
  }
}
