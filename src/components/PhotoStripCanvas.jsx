import { useState, useRef, useEffect } from 'react';
import { Camera, Upload, X } from 'lucide-react';
import { StickerArt } from './StickerArt';
import { FilterOverlay } from './FilterOverlay';
import {
  InteractiveFrameTop,
  InteractiveFrameBottom,
  BestCoupleTickerBar,
} from './InteractiveFrameChrome';
import {
  getInteractiveContainerClasses,
  COUPLE_BOW_THEMES,
  AUTUMN_COLLAGE_THEMES,
} from '../data/interactiveFrameThemes';

function buildSmoothSvgPath(points, width, height) {
  if (!points || points.length === 0) return '';
  const pts = points.map((p) => ({
    x: (p.x / 100) * width,
    y: (p.y / 100) * height,
  }));
  if (pts.length === 1) {
    return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${(pts[0].x + 0.2).toFixed(1)} ${pts[0].y.toFixed(1)}`;
  }
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

function FrameDecorations({ decorType, frameMeta }) {
  if (!decorType) return null;

  if (decorType === 'story-of-love') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {/* Top-right Lipstick Kiss Mark */}
        <svg className="absolute top-6 right-2 w-10 h-7 rotate-12 drop-shadow-sm" viewBox="0 0 80 54" fill="none">
          <path d="M10 27C18 16 28 13 36 20C39 22.5 41 22.5 44 20C52 13 62 16 70 27C60 29 50 26 40 27C30 26 20 29 10 27Z" fill="#9F1239" stroke="#FFF1F2" strokeWidth="2" />
          <path d="M13 30C22 44 33 48 40 44C47 48 58 44 67 30C57 33 47 32 40 31C33 32 23 33 13 30Z" fill="#881337" stroke="#FFF1F2" strokeWidth="2" />
        </svg>

        {/* Left Upper Torn Paper Cutout: "i love you" */}
        <div className="absolute top-[16%] -left-1 bg-[#f5ebe0] text-[#991b1b] px-2 py-1 rounded-sm border border-[#fecdd3] shadow-sm -rotate-12 font-serif italic font-bold text-[10px] leading-tight">
          i love you
        </div>

        {/* Mid-Right Wax Seal + Cutout Ribbon */}
        <svg className="absolute top-[34%] right-1.5 w-10 h-10 drop-shadow-md" viewBox="0 0 64 64" fill="none">
          <path d="M32 6C38 5 44 8 49 12C54 16 58 23 57 31C58 38 54 46 49 51C43 56 36 58 29 57C22 57 14 54 10 48C6 42 5 34 7 27C8 19 13 13 20 9C24 7 28 6 32 6Z" fill="#7F1D1D" stroke="#450A0A" strokeWidth="2" />
          <circle cx="32" cy="32" r="16" fill="#991B1B" stroke="#FCA5A5" strokeWidth="1.2" strokeOpacity="0.55" />
          <path d="M32 39C32 39 24 33 24 28C24 25.5 26 24 28.5 24C30 24 31.3 25 32 26.2C32.7 25 34 24 35.5 24C38 24 40 25.5 40 28C40 33 32 39 32 39Z" fill="#7F1D1D" stroke="#FECACA" strokeWidth="1.2" />
        </svg>
        <div className="absolute top-[43%] right-2 bg-[#f5ebe0] text-[#7f1d1d] px-2 py-0.5 rounded-full border border-[#991b1b]/40 shadow-xs rotate-2 font-serif italic text-[9px]">
          It&apos;s me &amp; you. Always
        </div>

        {/* Mid-Left Cutout: "Favorite person" */}
        <div className="absolute top-[59%] left-1 bg-[#f5ebe0] text-[#991b1b] px-2 py-0.5 rounded-xs shadow-sm -rotate-6 font-serif italic font-bold text-[10px]">
          Favorite person ↓
        </div>

        {/* Lower-Right Safety Pin Heart */}
        <svg className="absolute top-[57%] right-2 w-12 h-11 drop-shadow-md rotate-6" viewBox="0 0 76 66" fill="none">
          <path d="M36 55L20 42C11 35 10 22 18 16C24 11 32 14 36 20L34 36L38 41L36 55Z" fill="#B91C1C" stroke="#FEF2F2" strokeWidth="2" />
          <path d="M40 55L56 42C65 35 66 22 58 16C52 11 44 14 40 20L38 36L42 41L40 55Z" fill="#DC2626" stroke="#FEF2F2" strokeWidth="2" />
          <path d="M10 34H62" stroke="#E4E4E7" strokeWidth="3" strokeLinecap="round" />
          <rect x="57" y="29" width="11" height="10" rx="5" fill="none" stroke="#F4F4F5" strokeWidth="2.2" />
        </svg>

        {/* Bottom-Left Torn Newspaper Scrap + Vintage Love Postage Stamp */}
        <svg className="absolute bottom-6 left-0 w-16 h-14 opacity-90" viewBox="0 0 70 60" fill="none">
          <path d="M0 10L16 14L24 6L36 18L44 12L58 34L48 60H0V10Z" fill="#E7E5E4" stroke="#A8A29E" strokeWidth="1" />
          <path d="M4 22H28M4 28H34M4 34H40M4 40H36M4 46H42" stroke="#57534E" strokeWidth="1.5" strokeDasharray="4 2" />
        </svg>
        <svg className="absolute bottom-1 left-2 w-11 h-10 -rotate-3 drop-shadow-sm" viewBox="0 0 74 62" fill="none">
          <rect x="4" y="4" width="66" height="54" rx="2" fill="#FDE68A" stroke="#991B1B" strokeWidth="2" strokeDasharray="3 3" />
          <rect x="9" y="9" width="56" height="44" fill="#FEF3C7" stroke="#991B1B" strokeWidth="1.2" />
          <path d="M37 42C37 42 23 33 23 24C23 19.5 26.5 16 31 16C33.8 16 36 17.6 37 19.8C38 17.6 40.2 16 43 16C47.5 16 51 19.5 51 24C51 33 37 42 37 42Z" fill="#BE123C" />
        </svg>

        {/* Bottom-Right Antique Roman Clock */}
        <svg className="absolute bottom-3 right-2 w-12 h-12 drop-shadow-md" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="25" fill="#7F1D1D" stroke="#450A0A" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="16" fill="#F5EBDC" stroke="#450A0A" strokeWidth="1.5" />
          <path d="M32 9V14M32 50V55M9 32H14M50 32H55" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
          <path d="M32 32V21M32 32L40 36" stroke="#18181B" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="32" r="2.2" fill="#991B1B" />
        </svg>
      </div>
    );
  }

  if (decorType === 'autumn-scrapbook') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {/* Houndstooth Inner Border Frame Strip */}
        <div className="absolute inset-x-2.5 top-3 bottom-12 border-[6px] border-[#e6dccd]/85 rounded-sm opacity-90" />

        {/* Top-Center Brown Penco Clampy Bulldog Clip */}
        <svg className="absolute -top-1 left-1/2 -translate-x-1/2 w-18 h-12 drop-shadow-md" viewBox="0 0 100 72" fill="none">
          <path
            d="M36 8C36 4.7 38.7 2 42 2H58C61.3 2 64 4.7 64 8V34L88 38C92.4 38.7 96 42.5 96 47V64C96 66.2 94.2 68 92 68H8C5.8 68 4 66.2 4 64V47C4 42.5 7.6 38.7 12 38L36 34V8Z"
            fill="#5C3A28"
            stroke="#2B1A10"
            strokeWidth="2.5"
          />
          <circle cx="50" cy="12" r="3.8" fill="#2B1A10" stroke="#A8896C" strokeWidth="1.4" />
          <rect x="12" y="44" width="76" height="17" rx="3" fill="#4A2C1D" stroke="#D6C5B3" strokeWidth="1" strokeOpacity="0.6" />
          <polygon points="50,46 61,52.5 50,59 39,52.5" fill="none" stroke="#F5EBE0" strokeWidth="1.3" />
          <text x="50" y="55" textAnchor="middle" fill="#F5EBE0" fontSize="6" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
            CLAMPY
          </text>
        </svg>

        {/* Top-Left Vertical Vintage POST CARD Backing + Dried Orange Slices */}
        <div className="absolute top-3 left-0.5 w-7 h-28 bg-[#f5ebe0] border border-[#a89078] shadow-xs flex flex-col items-center justify-between py-1.5">
          <div className="w-4 h-5 border border-[#b91c1c]/70 text-[5px] text-[#991b1b] flex items-center justify-center font-mono">
            1¢
          </div>
          <span className="text-[7px] font-mono font-bold tracking-widest text-[#991b1b] [writing-mode:vertical-rl] rotate-180">
            POST CARD
          </span>
        </div>
        <svg className="absolute top-6 left-2 w-12 h-10 drop-shadow-sm" viewBox="0 0 84 68" fill="none">
          <circle cx="52" cy="28" r="21" fill="#F5EBE0" stroke="#9A3412" strokeWidth="2.2" />
          <circle cx="52" cy="28" r="17" fill="#EA580C" />
          <path d="M52 11V45M35 28H69M40 16L64 40M64 16L40 40" stroke="#FDE68A" strokeWidth="1.5" />
          <circle cx="28" cy="36" r="21" fill="#FEF3C7" stroke="#7C2D12" strokeWidth="2.2" />
          <circle cx="28" cy="36" r="17" fill="#C2410C" />
          <path d="M28 19V53M11 36H45M16 24L40 48M40 24L16 48" stroke="#FEF3C7" strokeWidth="1.6" />
        </svg>

        {/* Top-Right Tilted Cream Love Letter with Orange-Red Heart Seal */}
        <svg className="absolute top-6 right-1 w-14 h-10 rotate-18 drop-shadow-md" viewBox="0 0 84 60" fill="none">
          <rect x="4" y="6" width="76" height="48" rx="4" fill="#F5EBE0" stroke="#785E49" strokeWidth="2.2" />
          <path d="M5 8L42 34L79 8" stroke="#A89078" strokeWidth="2" />
          <path
            d="M42 39C42 39 33 33 33 27.5C33 24.8 35.2 23 37.8 23C39.6 23 41 24 42 25.5C43 24 44.4 23 46.2 23C48.8 23 51 24.8 51 27.5C51 33 42 39 42 39Z"
            fill="#C2410C"
          />
        </svg>

        {/* Upper-Left Two Origami Kraft Paper Stars */}
        <svg className="absolute top-[25%] left-1 w-10 h-10 -rotate-12 drop-shadow-sm" viewBox="0 0 64 64" fill="none">
          <polygon
            points="32,4 40,22 60,24 45,38 49,58 32,48 15,58 19,38 4,24 24,22"
            fill="#D4B483"
            stroke="#785E49"
            strokeWidth="2"
          />
          <path d="M32 4L32 48M4 24L45 38M60 24L19 38" stroke="#A68A64" strokeWidth="1" />
        </svg>
        <svg className="absolute top-[33%] left-2 w-10 h-10 rotate-12 drop-shadow-sm" viewBox="0 0 64 64" fill="none">
          <polygon
            points="32,4 40,22 60,24 45,38 49,58 32,48 15,58 19,38 4,24 24,22"
            fill="#C8A97E"
            stroke="#785E49"
            strokeWidth="2"
          />
          <path d="M32 4L32 48M4 24L45 38" stroke="#9C7A54" strokeWidth="1" />
        </svg>

        {/* Right Margin Vertical Newspaper Strip + Dark 4-Hole Vintage Button */}
        <div className="absolute top-[32%] right-0.5 w-5 h-44 bg-[#f5ebe0] border-l border-[#a89078] px-0.5 py-1 overflow-hidden opacity-90 flex flex-col gap-1">
          {Array.from({ length: 18 }, (_, i) => (
            <span key={i} className="block h-[2px] w-full bg-[#57534e]/55" />
          ))}
        </div>
        <svg className="absolute top-[35%] right-1 w-10 h-10 drop-shadow-md" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="24" fill="#3B2A1E" stroke="#1C130C" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="18" fill="#4A3728" stroke="#9C826B" strokeWidth="1.3" strokeDasharray="3 2" />
          <circle cx="26" cy="26" r="2.5" fill="#1C130C" />
          <circle cx="38" cy="26" r="2.5" fill="#1C130C" />
          <circle cx="26" cy="38" r="2.5" fill="#1C130C" />
          <circle cx="38" cy="38" r="2.5" fill="#1C130C" />
          <path d="M26 26L38 38M38 26L26 38" stroke="#D6C7B2" strokeWidth="2" strokeLinecap="round" />
        </svg>

        {/* Lower-Left Tilted Stub: "Ticket To Anywhere 146017" */}
        <div className="absolute top-[59%] left-0.5 bg-[#d6c7b2] text-[#2b1a10] px-2 py-1 rounded-xs border border-[#4a3b2c] shadow-sm rotate-12 flex items-center gap-1.5">
          <div className="flex flex-col leading-none font-serif font-bold text-[8px]">
            <span>Ticket To</span>
            <span>Anywhere</span>
          </div>
          <span className="border-l border-dashed border-[#4a3b2c] pl-1 text-[6px] font-mono font-bold [writing-mode:vertical-rl]">
            146017
          </span>
        </div>

        {/* Lower-Right Pressed Dried Pansy Flower */}
        <svg className="absolute top-[56%] right-0.5 w-11 h-11 drop-shadow-sm" viewBox="0 0 64 64" fill="none">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="32"
              cy="17"
              rx="9"
              ry="13"
              fill="#786452"
              fillOpacity="0.88"
              stroke="#3F2E21"
              strokeWidth="1.5"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="6" fill="#D97706" stroke="#3F2E21" strokeWidth="1.5" />
        </svg>

        {/* Bottom-Left Tartan Ribbon Bow */}
        <svg className="absolute bottom-7 left-1.5 w-14 h-11 drop-shadow-sm" viewBox="0 0 84 64" fill="none">
          <path d="M32 30L8 16L4 32L28 36Z" fill="#5C4938" stroke="#F5EBE0" strokeWidth="1.5" />
          <path d="M36 30L60 16L64 32L40 36Z" fill="#5C4938" stroke="#F5EBE0" strokeWidth="1.5" />
          <path d="M31 35L16 58L26 56L34 38Z" fill="#4A3728" stroke="#F5EBE0" strokeWidth="1.5" />
          <path d="M37 35L52 58L42 56L34 38Z" fill="#4A3728" stroke="#F5EBE0" strokeWidth="1.5" />
          <path d="M36 33L80 31V37L36 38Z" fill="#5C4938" stroke="#F5EBE0" strokeWidth="1.3" />
          <rect x="29" y="27" width="10" height="10" rx="2" fill="#3B2A1E" stroke="#F5EBE0" strokeWidth="1.5" />
        </svg>

        {/* Bottom-Center Newspaper Strip + "She's from heaven" Cutout */}
        <div className="absolute bottom-8 left-12 right-10 bg-[#f5ebe0] border border-[#a89078] px-2 py-1 shadow-xs flex items-center justify-center">
          <span className="bg-white px-2 py-0.5 border border-[#d6cfc4] font-serif italic text-[9px] text-[#2b1a10] font-semibold shadow-2xs">
            She&apos;s from heaven
          </span>
        </div>

        {/* Bottom-Right Red Apple with Carved Heart */}
        <svg className="absolute bottom-6 right-1 w-12 h-12 drop-shadow-md" viewBox="0 0 68 68" fill="none">
          <path d="M34 14C34 9 37 5 41 4" stroke="#F5EBE0" strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="M34 17C26 12 12 15 10 29C8 43 18 58 28 60C31 60.5 33 59 34 59C35 59 37 60.5 40 60C50 58 60 43 58 29C56 15 42 12 34 17Z"
            fill="#881337"
            stroke="#3B0714"
            strokeWidth="2.2"
          />
          <path
            d="M34 49C34 49 21 40 21 31C21 26.5 24.5 23.5 28.5 23.5C31 23.5 33 25 34 27C35 25 37 23.5 39.5 23.5C43.5 23.5 47 26.5 47 31C47 40 34 49 34 49Z"
            fill="#FEF3C7"
            stroke="#D97706"
            strokeWidth="1.5"
          />
        </svg>

        {/* Hand-drawn Cream Star Doodles on Bottom Dark Brown Footer */}
        <span className="absolute bottom-1.5 left-4 text-[10px] text-[#fde68a]/85">☆</span>
        <span className="absolute bottom-2 left-16 text-[9px] text-[#fde68a]/75">☆</span>
        <span className="absolute bottom-1.5 right-16 text-[9px] text-[#fde68a]/75">☆</span>
        <span className="absolute bottom-2 right-5 text-[10px] text-[#fde68a]/85">☆</span>
      </div>
    );
  }

  if (decorType === 'tweed-postcard') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {/* Top-left dried orange */}
        <svg className="absolute top-2 left-2 w-10 h-8 drop-shadow-xs" viewBox="0 0 84 68" fill="none">
          <circle cx="34" cy="34" r="22" fill="#FEF3C7" stroke="#7C2D12" strokeWidth="2.2" />
          <circle cx="34" cy="34" r="18" fill="#C2410C" />
          <path d="M34 16V52M16 34H52M21 21L47 47M47 21L21 47" stroke="#FEF3C7" strokeWidth="1.8" />
        </svg>
        {/* Top-right wax-sealed letter */}
        <svg className="absolute top-2.5 right-2 w-11 h-8 rotate-12 drop-shadow-xs" viewBox="0 0 84 60" fill="none">
          <rect x="4" y="6" width="76" height="48" rx="4" fill="#F5EBE0" stroke="#785E49" strokeWidth="2.2" />
          <path d="M5 8L42 34L79 8" stroke="#A89078" strokeWidth="2" />
          <circle cx="42" cy="31" r="6" fill="#C2410C" />
        </svg>
        {/* Bottom-left Ticket To Anywhere */}
        <div className="absolute bottom-6 left-2 bg-[#d6c7b2] text-[#2b1a10] px-2 py-0.5 rounded-xs border border-[#4a3b2c] -rotate-3 font-serif font-bold text-[8px] shadow-2xs">
          Ticket To Anywhere · 146017
        </div>
      </div>
    );
  }

  if (decorType === 'spidey') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {/* Corner Spiderwebs */}
        <svg className="absolute top-0 left-0 w-24 h-24 opacity-60" viewBox="0 0 80 80" fill="none">
          <path d="M0 0L80 28M0 0L58 58M0 0L28 80" stroke="#ffffff" strokeWidth="1.6" />
          <path d="M24 0C20 12 12 20 0 24M48 0C40 24 24 40 0 48M74 0C62 36 36 62 0 74" stroke="#ffffff" strokeWidth="1.3" />
        </svg>
        <svg className="absolute bottom-0 right-0 w-24 h-24 opacity-60 rotate-180" viewBox="0 0 80 80" fill="none">
          <path d="M0 0L80 28M0 0L58 58M0 0L28 80" stroke="#ffffff" strokeWidth="1.6" />
          <path d="M24 0C20 12 12 20 0 24M48 0C40 24 24 40 0 48M74 0C62 36 36 62 0 74" stroke="#ffffff" strokeWidth="1.3" />
        </svg>

        {/* Top-right Comic Starburst */}
        <svg className="absolute top-4 right-1.5 w-14 h-11 rotate-12 drop-shadow-sm" viewBox="0 0 84 66" fill="none">
          <path d="M42 4L50 18L68 10L62 27L80 33L63 43L71 58L52 52L43 63L35 50L16 58L22 41L5 34L22 25L13 10L32 17L42 4Z" fill="#fde047" stroke="#18181b" strokeWidth="2.5" />
          <text x="42" y="38" textAnchor="middle" fill="#dc2626" fontSize="12" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
            THWIP!
          </text>
        </svg>

        {/* Hanging Spider Silhouette on Mid-Left */}
        <svg className="absolute top-[28%] left-2 w-7 h-16 drop-shadow-xs" viewBox="0 0 32 72" fill="none">
          <path d="M16 0V42" stroke="#ffffff" strokeWidth="1.4" />
          <circle cx="16" cy="48" r="5" fill="#18181b" stroke="#ffffff" strokeWidth="1.4" />
          <circle cx="16" cy="56" r="3.2" fill="#dc2626" stroke="#ffffff" strokeWidth="1.2" />
          <path d="M11 46L3 42M11 49L2 50M11 52L4 58M21 46L29 42M21 49L30 50M21 52L28 58" stroke="#18181b" strokeWidth="1.8" strokeLinecap="round" />
        </svg>

        {/* Bottom-left Comic Newspaper Cutout */}
        <div className="absolute bottom-5 left-1.5 bg-[#fef08a] text-zinc-950 px-2 py-0.5 border-2 border-zinc-950 shadow-xs -rotate-6 text-[9px] font-extrabold tracking-wider uppercase">
          DAILY SNAP!
        </div>
      </div>
    );
  }

  if (decorType === 'coquette') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {/* Top-left Satin Pink Bow */}
        <svg className="absolute top-3 left-2 w-12 h-9 -rotate-12 drop-shadow-xs" viewBox="0 0 80 58" fill="none">
          <path d="M40 28C28 12 10 10 8 22C6 33 22 36 40 28Z" fill="#FF8FAB" stroke="#831843" strokeWidth="2.2" />
          <path d="M40 28C52 12 70 10 72 22C74 33 58 36 40 28Z" fill="#FF8FAB" stroke="#831843" strokeWidth="2.2" />
          <path d="M36 31L22 52L30 48L38 34M44 31L58 52L50 48L42 34" fill="#FB6F92" stroke="#831843" strokeWidth="2.2" />
          <circle cx="40" cy="28" r="5" fill="#FFE5EC" stroke="#831843" strokeWidth="2" />
        </svg>

        {/* Mid-right Washi + Text Tape */}
        <div className="absolute top-[42%] right-1 bg-[#ffe4e6] text-[#9f1239] px-2 py-0.5 border border-[#f472b6] rotate-6 font-serif italic text-[10px] shadow-xs">
          our story ♡
        </div>

        {/* Bottom-left Pressed Daisy */}
        <svg className="absolute bottom-6 left-2 w-9 h-9 drop-shadow-xs" viewBox="0 0 64 64" fill="none">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse key={deg} cx="32" cy="14" rx="6.5" ry="10" fill="#FFFFFF" stroke="#831843" strokeWidth="1.8" transform={`rotate(${deg} 32 32)`} />
          ))}
          <circle cx="32" cy="32" r="9" fill="#FFE169" stroke="#831843" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  if (decorType === 'y2k-scrapbook') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {/* Striped Washi Tape Top Corners */}
        <svg className="absolute top-2 -left-2 w-14 h-5 -rotate-12 opacity-90" viewBox="0 0 100 34" fill="none">
          <path d="M4 6L96 4L93 12L97 20L94 29L6 30L9 21L3 14L4 6Z" fill="#A5ECEA" stroke="#18181B" strokeWidth="2" />
        </svg>
        <svg className="absolute top-3 right-1 w-9 h-9" viewBox="0 0 64 64" fill="none">
          <path d="M32 4L38.5 25.5L60 32L38.5 38.5L32 60L25.5 38.5L4 32L25.5 25.5L32 4Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.4" />
        </svg>
        {/* Holographic CD Bottom Right */}
        <svg className="absolute bottom-3 -right-2 w-12 h-12 opacity-90" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="24" fill="#E0F2FE" stroke="#18181B" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="8" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
          <circle cx="32" cy="32" r="3.5" fill="#18181B" />
        </svg>
      </div>
    );
  }

  if (decorType === 'fun-doodle') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <svg className="absolute top-3 right-2 w-10 h-10 rotate-12" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="24" fill="#FFE169" stroke="#141416" strokeWidth="2.8" />
          <ellipse cx="24" cy="25" rx="2.5" ry="4.5" fill="#141416" />
          <ellipse cx="40" cy="25" rx="2.5" ry="4.5" fill="#141416" />
          <path d="M20 35C22 44 42 44 44 35" stroke="#141416" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
        <div className="absolute top-[45%] left-1.5 bg-[#c8f6aa] text-zinc-900 px-2 py-0.5 border-2 border-zinc-900 -rotate-6 text-[9px] font-extrabold shadow-xs">
          GOOD TIMES!
        </div>
        <svg className="absolute bottom-5 right-2 w-9 h-9" viewBox="0 0 64 64" fill="none">
          <path d="M36 6L14 35H30L25 58L50 28H33L36 6Z" fill="#F43F5E" stroke="#141416" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  if (decorType === 'romance-hearts' || decorType === 'romance-soft') {
    const strokeColor = decorType === 'romance-hearts' ? '#fb7185' : '#f43f5e';
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <svg className="absolute top-2.5 left-2.5 w-5 h-5 opacity-75" viewBox="0 0 24 24" fill={strokeColor}>
          <path d="M12 21s-7-4.5-9.2-8.4C1.2 9.7 2.8 6 6.5 6c2 0 3.7 1.1 4.5 2.6C11.8 7.1 13.5 6 15.5 6 19.2 6 20.8 9.7 19.2 12.6 17 16.5 12 21 12 21z" />
        </svg>
        <svg className="absolute bottom-2.5 right-2.5 w-5 h-5 opacity-75" viewBox="0 0 24 24" fill={strokeColor}>
          <path d="M12 21s-7-4.5-9.2-8.4C1.2 9.7 2.8 6 6.5 6c2 0 3.7 1.1 4.5 2.6C11.8 7.1 13.5 6 15.5 6 19.2 6 20.8 9.7 19.2 12.6 17 16.5 12 21 12 21z" />
        </svg>
      </div>
    );
  }

  if (decorType === 'cyber' || decorType === 'gotham') {
    const color = decorType === 'cyber' ? '#22d3ee' : '#facc15';
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <span className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2" style={{ borderColor: color }} />
        <span className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2" style={{ borderColor: color }} />
        <span className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2" style={{ borderColor: color }} />
        <span className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2" style={{ borderColor: color }} />
      </div>
    );
  }

  if (decorType === 'comic') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <span className="absolute top-2 right-3 text-[10px] font-extrabold tracking-widest text-rose-600 rotate-6">
          POW!
        </span>
        <span className="absolute bottom-2 left-3 text-[10px] font-extrabold tracking-widest text-blue-700 -rotate-6">
          ZAP!
        </span>
      </div>
    );
  }

  if (decorType === 'arcade') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <span className="absolute top-2 left-2.5 w-2 h-2 bg-[#fde047]" />
        <span className="absolute top-2 right-2.5 w-2 h-2 bg-[#a5f3fc]" />
        <span className="absolute bottom-2 left-2.5 w-2 h-2 bg-[#a5f3fc]" />
        <span className="absolute bottom-2 right-2.5 w-2 h-2 bg-[#fde047]" />
      </div>
    );
  }

  if (decorType === 'receipt') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <div className="absolute top-1.5 right-3 text-[8px] font-mono text-zinc-500">
          QTY 04 · PAID
        </div>
        <div className="absolute bottom-8 inset-x-4 border-t border-dashed border-zinc-400 flex items-center justify-between pt-1 text-[8px] font-mono text-zinc-600">
          <span>SUBTOTAL MEMORIES</span>
          <span>100%</span>
        </div>
        <svg className="absolute bottom-1.5 right-3 w-14 h-5 opacity-80" viewBox="0 0 90 30" fill="none">
          <path
            d="M4 2V26M9 2V26M12 2V26M18 2V26M23 2V26M28 2V26M31 2V26M38 2V26M42 2V26M46 2V26M52 2V26M57 2V26M62 2V26M67 2V26M74 2V26M79 2V26M84 2V26"
            stroke="#18181B"
            strokeWidth="2"
          />
        </svg>
      </div>
    );
  }

  if (decorType === 'concert-vip') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {/* Top punch hole */}
        <span className="absolute top-1.5 left-1/2 -translate-x-1/2 w-5 h-2 rounded-full bg-zinc-950 border border-[#f472b6]" />
        {/* Top-right holographic VIP sticker */}
        <div className="absolute top-3 right-2 bg-[#fde047] text-zinc-950 px-1.5 py-0.5 rounded-xs border border-zinc-950 text-[8px] font-mono font-bold rotate-6">
          VIP · ROW A
        </div>
        {/* Bottom-left backstage stub */}
        <div className="absolute bottom-7 inset-x-3 border-t border-dashed border-[#f472b6]/60" />
        <svg className="absolute top-[46%] right-1 w-8 h-8 opacity-85" viewBox="0 0 64 64" fill="none">
          <path d="M32 6L37 25L56 32L37 39L32 58L27 39L8 32L27 25L32 6Z" fill="#f472b6" stroke="#18181b" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  if (decorType === 'cozy-cafe') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {/* Notebook binder holes on left margin */}
        <div className="absolute inset-y-6 left-1 flex flex-col justify-between">
          {Array.from({ length: 8 }, (_, idx) => (
            <span key={idx} className="w-2 h-2 rounded-full bg-[#e7e0d3] border border-[#a8a29e]" />
          ))}
        </div>
        {/* Matcha Iced Cup Top-Right */}
        <svg className="absolute top-2.5 right-2 w-8 h-8 rotate-6" viewBox="0 0 64 64" fill="none">
          <path d="M20 14L23 56H41L44 14H20Z" fill="#FAF6EE" stroke="#3F2E21" strokeWidth="2.4" />
          <path d="M21 30H43L41.5 52H22.5L21 30Z" fill="#A3B18A" />
          <path d="M36 6L33 26" stroke="#3F2E21" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
        {/* Handwriting sticker tag */}
        <div className="absolute bottom-7 left-3 bg-[#f5ebe0] text-[#3f2e21] px-2 py-0.5 border border-[#d6cfc4] -rotate-3 font-serif italic text-[9px] shadow-xs">
          un moment doux ☕
        </div>
      </div>
    );
  }

  if (decorType === 'digicam') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {/* Top-left REC indicator */}
        <div className="absolute top-2.5 left-3 flex items-center gap-1 text-[9px] font-mono font-bold text-rose-500">
          <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
          REC
        </div>
        {/* Top-right battery */}
        <svg className="absolute top-2.5 right-3 w-6 h-3" viewBox="0 0 28 14" fill="none">
          <rect x="1" y="2" width="22" height="10" rx="1.5" stroke="#a1a1aa" strokeWidth="1.5" />
          <rect x="3" y="4" width="14" height="6" fill="#4ade80" />
          <rect x="24" y="4.5" width="3" height="5" fill="#a1a1aa" />
        </svg>
        {/* Bottom-right orange digicam OSD readout */}
        <div className="absolute bottom-7 right-3 text-[9px] font-mono font-bold text-orange-400 tracking-wider">
          ISO 400 · 1/125
        </div>
      </div>
    );
  }

  if (decorType === 'cinema') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {/* Ticket side punch-outs */}
        <span className="absolute top-1/2 -left-2.5 -translate-y-1/2 w-5 h-5 rounded-full bg-[#f1efe9] border-2 border-[#991b1b]" />
        <span className="absolute top-1/2 -right-2.5 -translate-y-1/2 w-5 h-5 rounded-full bg-[#f1efe9] border-2 border-[#991b1b]" />
        <div className="absolute top-2 left-3 text-[8px] font-mono font-bold text-[#991b1b] tracking-widest">
          ADMIT ONE
        </div>
        <div className="absolute top-2 right-3 text-[8px] font-mono font-bold text-[#991b1b]">
          ★ ★ ★
        </div>
        <div className="absolute bottom-7 inset-x-4 border-t-2 border-dotted border-[#991b1b]/60" />
      </div>
    );
  }

  if (decorType === 'strawberry-milk') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {/* Top-left strawberry */}
        <svg className="absolute top-2 left-2 w-8 h-8 -rotate-12 drop-shadow-xs" viewBox="0 0 64 64" fill="none">
          <path d="M32 54C22 50 14 36 16 24C18 17 24 15 32 15C40 15 46 17 48 24C50 36 42 50 32 54Z" fill="#FB7185" stroke="#881337" strokeWidth="2.4" />
          <path d="M22 16C25 10 30 9 32 14C34 9 39 10 42 16C38 19 26 19 22 16Z" fill="#4ADE80" stroke="#14532D" strokeWidth="2" />
        </svg>
        {/* Mid-right cute ribbon label */}
        <div className="absolute top-[45%] right-1.5 bg-white text-[#9f1239] px-2 py-0.5 rounded-full border border-[#fb7185] rotate-6 font-serif italic text-[9px] shadow-xs">
          fresh &amp; sweet ♡
        </div>
        {/* Bottom-right second strawberry */}
        <svg className="absolute bottom-6 right-2 w-7 h-7 rotate-12 drop-shadow-xs" viewBox="0 0 64 64" fill="none">
          <path d="M32 54C22 50 14 36 16 24C18 17 24 15 32 15C40 15 46 17 48 24C50 36 42 50 32 54Z" fill="#FB7185" stroke="#881337" strokeWidth="2.4" />
          <path d="M22 16C25 10 30 9 32 14C34 9 39 10 42 16C38 19 26 19 22 16Z" fill="#4ADE80" stroke="#14532D" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  if (decorType === 'best-couple-bows') {
    const bow = COUPLE_BOW_THEMES[frameMeta?.coupleBowTheme] || COUPLE_BOW_THEMES['red-gingham'];
    const patId = `gingham-bow-${frameMeta?.coupleBowTheme || 'red-gingham'}`;
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {/* Top-left delicate dark satin bow pinned to upper hero corner */}
        <svg className="absolute top-[116px] left-2.5 w-7 h-6 -rotate-12 drop-shadow-xs" viewBox="0 0 48 36" fill="none">
          <path d="M22 16C14 8 4 7 4 14C4 20 13 21 22 17Z" fill="#71717a" stroke="#18181b" strokeWidth="1.5" />
          <path d="M26 16C34 8 44 7 44 14C44 20 35 21 26 17Z" fill="#71717a" stroke="#18181b" strokeWidth="1.5" />
          <path d="M21 18L13 33L19 30L23 20Z" fill="#52525b" stroke="#18181b" strokeWidth="1.3" />
          <path d="M27 18L35 33L29 30L25 20Z" fill="#52525b" stroke="#18181b" strokeWidth="1.3" />
          <circle cx="24" cy="16.5" r="3.2" fill="#3f3f46" stroke="#18181b" strokeWidth="1.4" />
        </svg>

        {/* Top-right delicate dark satin bow pinned to upper hero corner */}
        <svg className="absolute top-[116px] right-2.5 w-7 h-6 rotate-12 drop-shadow-xs" viewBox="0 0 48 36" fill="none">
          <path d="M22 16C14 8 4 7 4 14C4 20 13 21 22 17Z" fill="#71717a" stroke="#18181b" strokeWidth="1.5" />
          <path d="M26 16C34 8 44 7 44 14C44 20 35 21 26 17Z" fill="#71717a" stroke="#18181b" strokeWidth="1.5" />
          <path d="M21 18L13 33L19 30L23 20Z" fill="#52525b" stroke="#18181b" strokeWidth="1.3" />
          <path d="M27 18L35 33L29 30L25 20Z" fill="#52525b" stroke="#18181b" strokeWidth="1.3" />
          <circle cx="24" cy="16.5" r="3.2" fill="#3f3f46" stroke="#18181b" strokeWidth="1.4" />
        </svg>

        {/* Signature Bottom-Left Gingham Woven Fabric Bow */}
        <svg className="absolute -bottom-1 -left-1 w-[74px] h-[68px] -rotate-12 drop-shadow-md" viewBox="0 0 110 100" fill="none">
          <defs>
            <pattern id={patId} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
              <rect width="10" height="10" fill={bow.base} />
              {bow.isGingham && (
                <>
                  <rect width="5" height="10" fill={bow.stripe} fillOpacity="0.48" />
                  <rect width="10" height="5" fill={bow.stripe} fillOpacity="0.48" />
                  <rect width="5" height="5" fill={bow.dark} fillOpacity="0.72" />
                </>
              )}
            </pattern>
          </defs>
          {/* Hanging ribbon tails */}
          <path
            d="M46 49L14 91L28 87L36 96L53 54Z"
            fill={`url(#${patId})`}
            stroke={bow.stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M58 49L86 92L72 87L64 96L52 54Z"
            fill={`url(#${patId})`}
            stroke={bow.stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Left full loop */}
          <path
            d="M48 45C36 22 14 14 10 31C6 46 21 56 46 49Z"
            fill={`url(#${patId})`}
            stroke={bow.stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Right full loop */}
          <path
            d="M56 45C70 22 93 15 97 32C101 47 84 57 58 49Z"
            fill={`url(#${patId})`}
            stroke={bow.stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Inner fold creases */}
          <path d="M44 45C32 39 24 38 19 41" stroke={bow.stroke} strokeWidth="1.5" strokeOpacity="0.55" strokeLinecap="round" />
          <path d="M60 45C72 39 81 38 86 42" stroke={bow.stroke} strokeWidth="1.5" strokeOpacity="0.55" strokeLinecap="round" />
          {/* Center fabric knot */}
          <rect
            x="43"
            y="38"
            width="18"
            height="16"
            rx="6"
            fill={`url(#${patId})`}
            stroke={bow.stroke}
            strokeWidth="2.2"
          />
        </svg>
      </div>
    );
  }

  if (decorType === 'autumn-collage') {
    const quoteText = frameMeta?.collageQuote || "She's from heaven";
    const ticketText = frameMeta?.collageTicket || 'Ticket To Anywhere';
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {/* Top-Center Brown Penco Clampy Binder Clip */}
        <svg className="absolute top-[22px] left-1/2 -translate-x-1/2 w-[74px] h-[54px] drop-shadow-md" viewBox="0 0 110 80" fill="none">
          <path
            d="M44 8C44 4 47 2 55 2C63 2 66 4 66 8V38H44V8Z"
            fill="#4e3022"
            stroke="#24130c"
            strokeWidth="2.2"
          />
          <rect x="49" y="9" width="12" height="10" rx="5" fill="#2c1911" />
          <path
            d="M14 40C14 35 18 33 24 33H86C92 33 96 35 96 40V58C96 63 92 65 86 65H24C18 65 14 63 14 58V40Z"
            fill="#472b1e"
            stroke="#24130c"
            strokeWidth="2.2"
          />
          <path d="M22 46H88" stroke="#6d4836" strokeWidth="1.2" strokeOpacity="0.6" />
          <polygon points="55,40 71,49 55,58 39,49" fill="#f3ead8" fillOpacity="0.88" />
          <text x="55" y="51.5" textAnchor="middle" fill="#2b170e" fontSize="6.5" fontWeight="800" fontFamily="monospace">
            CLAMPY
          </text>
          <text x="27" y="51.5" textAnchor="middle" fill="#e6d7c3" fontSize="4.2" fontFamily="monospace" opacity="0.8">
            BINDING
          </text>
          <text x="83" y="51.5" textAnchor="middle" fill="#e6d7c3" fontSize="4.2" fontFamily="monospace" opacity="0.8">
            PLA-CLIP
          </text>
        </svg>

        {/* Top-Left Double Dried Blood-Orange Slices */}
        <svg className="absolute top-[30px] left-3 w-16 h-12 drop-shadow-sm" viewBox="0 0 96 68" fill="none">
          {/* Back orange slice */}
          <g transform="translate(26, 2)">
            <circle cx="28" cy="28" r="24" fill="#d97736" stroke="#f7ebd8" strokeWidth="2.4" />
            <circle cx="28" cy="28" r="19" fill="#b44324" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="28"
                y1="28"
                x2={28 + Math.cos((deg * Math.PI) / 180) * 18}
                y2={28 + Math.sin((deg * Math.PI) / 180) * 18}
                stroke="#f5e1c8"
                strokeWidth="1.5"
              />
            ))}
            <circle cx="28" cy="28" r="3" fill="#f5e1c8" />
          </g>
          {/* Front orange slice */}
          <g transform="translate(2, 12)">
            <circle cx="26" cy="26" r="22" fill="#c95b2a" stroke="#f8efe0" strokeWidth="2.6" />
            <circle cx="26" cy="26" r="17.5" fill="#9a2f1d" />
            {[15, 60, 105, 150, 195, 240, 285, 330].map((deg) => (
              <line
                key={deg}
                x1="26"
                y1="26"
                x2={26 + Math.cos((deg * Math.PI) / 180) * 17}
                y2={26 + Math.sin((deg * Math.PI) / 180) * 17}
                stroke="#f6e6d0"
                strokeWidth="1.5"
              />
            ))}
            <circle cx="26" cy="26" r="2.8" fill="#f6e6d0" />
          </g>
        </svg>

        {/* Top-Right Sealed Love Letter Envelope */}
        <svg className="absolute top-[46px] right-2.5 w-14 h-11 rotate-[26deg] drop-shadow-md" viewBox="0 0 84 56" fill="none">
          <rect x="4" y="4" width="76" height="48" rx="3" fill="#f2ece1" stroke="#c8beac" strokeWidth="1.5" />
          <path d="M4 6L42 32L80 6" stroke="#d1c7b7" strokeWidth="1.8" fill="#ebe3d5" />
          <path d="M4 50L30 28M80 50L54 28" stroke="#d8cfc0" strokeWidth="1.3" />
          <path
            d="M42 37C42 37 33 31.5 33 26.8C33 24 35.2 22 37.8 22C39.6 22 41.2 23 42 24.4C42.8 23 44.4 22 46.2 22C48.8 22 51 24 51 26.8C51 31.5 42 37 42 37Z"
            fill="#c8281e"
          />
        </svg>

        {/* Upper-Left Stacked Origami Kraft Stars */}
        <svg className="absolute top-[24%] left-3 w-11 h-11 -rotate-12 drop-shadow-sm" viewBox="0 0 64 64" fill="none">
          <polygon points="32,4 40,22 60,24 44,37 49,57 32,46 15,57 20,37 4,24 24,22" fill="#cbb089" stroke="#8a6c44" strokeWidth="1.4" />
          <polygon points="32,4 32,32 40,22" fill="#e2cda8" />
          <polygon points="32,32 60,24 44,37" fill="#b4956b" />
          <polygon points="32,32 49,57 32,46" fill="#9c7e56" />
          <polygon points="32,32 15,57 20,37" fill="#d9c198" />
          <polygon points="32,32 4,24 24,22" fill="#e4d0ad" />
        </svg>
        <svg className="absolute top-[33%] left-2.5 w-12 h-12 rotate-6 drop-shadow-sm" viewBox="0 0 64 64" fill="none">
          <polygon points="32,4 40,22 60,24 44,37 49,57 32,46 15,57 20,37 4,24 24,22" fill="#c7ab82" stroke="#856841" strokeWidth="1.4" />
          <polygon points="32,4 32,32 40,22" fill="#e4d1ae" />
          <polygon points="32,32 60,24 44,37" fill="#b19167" />
          <polygon points="32,32 49,57 32,46" fill="#987a52" />
          <polygon points="32,32 15,57 20,37" fill="#d8bf95" />
          <polygon points="32,32 4,24 24,22" fill="#e5d2b0" />
        </svg>

        {/* Mid-Right Dark Vintage 4-Hole Wooden Button */}
        <svg className="absolute top-[35%] right-2 w-10 h-10 drop-shadow-md" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="27" fill="#3b2f28" stroke="#1e1713" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="20" fill="#2c221d" stroke="#5e4c41" strokeWidth="1.5" />
          <circle cx="26" cy="26" r="2.7" fill="#140e0b" />
          <circle cx="38" cy="26" r="2.7" fill="#140e0b" />
          <circle cx="26" cy="38" r="2.7" fill="#140e0b" />
          <circle cx="38" cy="38" r="2.7" fill="#140e0b" />
          <path d="M26 26L38 38M38 26L26 38" stroke="#8c7a6b" strokeWidth="1.6" strokeLinecap="round" />
        </svg>

        {/* Lower-Mid-Right Pressed Vintage Dried Hibiscus Flower */}
        <svg className="absolute top-[55%] right-1.5 w-14 h-14 rotate-12 drop-shadow-sm" viewBox="0 0 80 80" fill="none">
          <g opacity="0.95">
            <ellipse cx="40" cy="22" rx="14" ry="18" fill="#8b736c" stroke="#594641" strokeWidth="1.2" />
            <ellipse cx="58" cy="35" rx="14" ry="18" transform="rotate(72 58 35)" fill="#7d6761" stroke="#52403c" strokeWidth="1.2" />
            <ellipse cx="51" cy="56" rx="14" ry="18" transform="rotate(144 51 56)" fill="#967f75" stroke="#594641" strokeWidth="1.2" />
            <ellipse cx="29" cy="56" rx="14" ry="18" transform="rotate(216 29 56)" fill="#846d66" stroke="#52403c" strokeWidth="1.2" />
            <ellipse cx="22" cy="35" rx="14" ry="18" transform="rotate(288 22 35)" fill="#9a8379" stroke="#594641" strokeWidth="1.2" />
            <circle cx="40" cy="40" r="8" fill="#5b3428" />
            <circle cx="40" cy="40" r="3.5" fill="#d4a359" />
          </g>
        </svg>

        {/* Lower-Left Vintage "Ticket To Anywhere" Stub */}
        <div className="absolute top-[58%] left-1.5 rotate-[14deg] bg-[#d6ccb7] text-[#2b2118] border border-[#7c6d56] px-2 py-1 shadow-sm flex items-center gap-1.5">
          <div className="flex flex-col leading-tight border-r border-dashed border-[#7c6d56] pr-1.5">
            <span className="font-serif text-[7.5px] font-bold tracking-tight whitespace-nowrap">
              {ticketText}
            </span>
          </div>
          <span className="font-mono text-[6px] tracking-widest [writing-mode:vertical-rl] opacity-80">
            146017
          </span>
        </div>

        {/* Bottom Vintage Torn Book-Page Strip + "She's from heaven" Cutout */}
        <div className="absolute bottom-[50px] left-[28%] right-[12%] bg-[#efe7d6] border-y border-[#c7baa0] px-2 py-1.5 shadow-sm overflow-hidden">
          <p className="font-serif text-[5.5px] leading-[1.28] text-[#5e5141]/75 text-justify select-none">
            The setting sun is reflected from the windows of the almshouse as brightly as from the rich man&apos;s abode; the snow melts before its door as early in the spring. A quiet mind may live as contentedly there, and have as cheery thoughts.
          </p>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="bg-[#fbf8f1] text-[#231912] px-2.5 py-0.5 shadow-xs font-serif italic text-[9.5px] font-medium tracking-wide border border-[#e3d9c5]">
              {quoteText}
            </span>
          </div>
        </div>

        {/* Bottom-Left Brown & Cream Plaid Fabric Bow */}
        <svg className="absolute bottom-[54px] left-[10%] w-20 h-12 -rotate-6 drop-shadow-md" viewBox="0 0 120 72" fill="none">
          <defs>
            <pattern id="autumn-plaid-bow" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill="#efe7d8" />
              <rect width="4" height="8" fill="#4e3726" fillOpacity="0.6" />
              <rect width="8" height="4" fill="#4e3726" fillOpacity="0.6" />
              <rect width="4" height="4" fill="#2c1d12" fillOpacity="0.85" />
            </pattern>
          </defs>
          {/* Ribbon tails */}
          <path d="M52 38L16 44L14 34L50 31Z" fill="url(#autumn-plaid-bow)" stroke="#24160d" strokeWidth="1.6" />
          <path d="M62 38L108 32L106 23L62 30Z" fill="url(#autumn-plaid-bow)" stroke="#24160d" strokeWidth="1.6" />
          {/* Vertical loops */}
          <path d="M52 32L44 7L54 4L60 31Z" fill="url(#autumn-plaid-bow)" stroke="#24160d" strokeWidth="1.6" />
          <path d="M54 38L52 67L62 67L62 38Z" fill="url(#autumn-plaid-bow)" stroke="#24160d" strokeWidth="1.6" />
          <path d="M62 34L84 14L91 21L65 38Z" fill="url(#autumn-plaid-bow)" stroke="#24160d" strokeWidth="1.6" />
          {/* Knot */}
          <rect x="50" y="29" width="14" height="11" rx="3" fill="url(#autumn-plaid-bow)" stroke="#24160d" strokeWidth="1.8" />
        </svg>

        {/* Bottom-Right Glossy Red Apple with Carved Cream Heart */}
        <svg className="absolute bottom-[56px] right-2.5 w-12 h-12 rotate-6 drop-shadow-md" viewBox="0 0 64 64" fill="none">
          <path
            d="M32 16C26 11 13 13 11 26C9 39 19 56 29 56C31.5 56 32.5 54.5 34 54.5C35.5 54.5 36.8 56 39 56C49 56 57 40 55 26C53 13 40 11 32 16Z"
            fill="#9b111e"
            stroke="#5c0810"
            strokeWidth="1.8"
          />
          <ellipse cx="22" cy="24" rx="4" ry="7" transform="rotate(-20 22 24)" fill="#dc2626" fillOpacity="0.45" />
          <path d="M32 16C32 11 34 7 37 5" stroke="#4a2e1b" strokeWidth="2.4" strokeLinecap="round" />
          {/* Carved Cream Heart */}
          <path
            d="M35 45C35 45 23 37.5 23 30C23 26.2 26 23.5 29.5 23.5C31.8 23.5 33.8 24.8 35 26.8C36.2 24.8 38.2 23.5 40.5 23.5C44 23.5 47 26.2 47 30C47 37.5 35 45 35 45Z"
            fill="#f7eed2"
            stroke="#7a151b"
            strokeWidth="1.2"
          />
        </svg>
      </div>
    );
  }

  return null;
}

export function PhotoStripCanvas({
  stripRef,
  layout,
  frame,
  filter,
  photos,
  liveClips,
  isLivePreviewPlaying,
  livePreviewFrame,
  exportMode = 'normal',
  stickers,
  selectedStickerId,
  onSelectSticker,
  onUpdateSticker,
  frameMeta,
  onUpdateFrameMeta,
  doodleStrokes = [],
  isDrawingMode = false,
  activeDoodleColor = '#18181b',
  activeDoodleWidth = 3,
  onAddDoodleStroke,
  stripTitle,
  stripSubtitle,
  showDateStamp,
  photoRadius,
  photoGap,
  isDualMode,
  myName,
  friendName,
  swapLayout,
  isExporting,
  onRetakeSlot,
  onUploadToSlot,
  onClearSlot,
}) {
  const doodleLayerRef = useRef(null);
  const [svgSize, setSvgSize] = useState({ width: 320, height: 640 });
  const [draftStroke, setDraftStroke] = useState(null);
  const draftStrokeRef = useRef(null);

  useEffect(() => {
    const el = doodleLayerRef.current;
    if (!el) return undefined;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSvgSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(update);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [layout.id, frame.id]);

  const getRelativePoint = (clientX, clientY) => {
    const el = doodleLayerRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100)),
    };
  };

  const handleDoodlePointerDown = (e) => {
    if (!isDrawingMode || isExporting) return;
    e.stopPropagation();
    e.preventDefault();
    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }
    const pt = getRelativePoint(e.clientX, e.clientY);
    if (!pt) return;
    const stroke = {
      id: `doodle-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      color: activeDoodleColor,
      width: activeDoodleWidth,
      points: [pt],
    };
    draftStrokeRef.current = stroke;
    setDraftStroke(stroke);
  };

  const handleDoodlePointerMove = (e) => {
    if (!draftStrokeRef.current) return;
    e.stopPropagation();
    e.preventDefault();
    const pt = getRelativePoint(e.clientX, e.clientY);
    if (!pt) return;
    const prevPts = draftStrokeRef.current.points;
    const last = prevPts[prevPts.length - 1];
    if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 0.35) return;
    const updated = {
      ...draftStrokeRef.current,
      points: [...prevPts, pt],
    };
    draftStrokeRef.current = updated;
    setDraftStroke(updated);
  };

  const finishDoodleStroke = () => {
    if (!draftStrokeRef.current) return;
    const committed = draftStrokeRef.current;
    draftStrokeRef.current = null;
    setDraftStroke(null);
    if (onAddDoodleStroke && committed.points.length > 0) {
      onAddDoodleStroke(committed);
    }
  };

  const fontClassMap = {
    sans: 'font-sans',
    serif: 'font-serif',
    mono: 'font-mono',
  };

  const radiusClass = photoRadius === 'rounded' ? 'rounded-lg' : 'rounded-none';
  const gapClass = photoGap === 'tight' ? 'gap-1.5' : 'gap-2.5';
  const isOverlayExport = exportMode === 'overlay';
  const resolvedTheme = getInteractiveContainerClasses(frame, frameMeta || {});

  // Compute display slots based on solo vs dual mode
  const totalSlots = layout.slots;
  const resolvedPhotos = Array.from({ length: totalSlots }, (_, idx) => {
    if (isDualMode && layout.supportsDual) {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const useFriend = swapLayout ? col === 0 : col === 1;
      if (useFriend) {
        return photos.friend[row] || null;
      }
      return photos.mine[row] || null;
    }
    return photos.mine[idx] || null;
  });

  const resolvedClips = Array.from({ length: totalSlots }, (_, idx) => {
    if (!liveClips) return null;
    if (isDualMode && layout.supportsDual) {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const useFriend = swapLayout ? col === 0 : col === 1;
      return useFriend ? liveClips.friend?.[row] || null : liveClips.mine?.[row] || null;
    }
    return liveClips.mine?.[idx] || null;
  });

  const handleStickerPointerDown = (e, sticker) => {
    e.stopPropagation();
    e.preventDefault();
    onSelectSticker(sticker.id);

    const layer = e.currentTarget.parentElement;
    if (!layer) return;

    const rect = layer.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const initialX = sticker.x;
    const initialY = sticker.y;

    const handlePointerMove = (moveEvent) => {
      const deltaX = ((moveEvent.clientX - startX) / rect.width) * 100;
      const deltaY = ((moveEvent.clientY - startY) / rect.height) * 100;

      const nextX = Math.max(4, Math.min(96, initialX + deltaX));
      const nextY = Math.max(4, Math.min(96, initialY + deltaY));
      onUpdateSticker(sticker.id, { x: nextX, y: nextY });
    };

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const renderSlot = (slotIndex, extraClass = '') => {
    const staticSrc = resolvedPhotos[slotIndex];
    const clip = resolvedClips[slotIndex];
    const activeLiveSrc =
      !isExporting && isLivePreviewPlaying && Array.isArray(clip) && clip.length > 0
        ? clip[livePreviewFrame % clip.length]
        : null;
    const imgSrc = activeLiveSrc || staticSrc;

    return (
      <div
        key={slotIndex}
        data-slot-index={slotIndex}
        className={`relative overflow-hidden border ${frame.slotBgClass} ${radiusClass} ${layout.slotAspectClass} ${extraClass} group`}
      >
        {imgSrc ? (
          <>
            <img
              src={imgSrc}
              alt={`Foto slot ${slotIndex + 1}`}
              className="w-full h-full object-cover select-none pointer-events-none"
              style={{ filter: filter.cssFilter === 'none' ? undefined : filter.cssFilter }}
            />
            <FilterOverlay filter={filter} />
            {!isExporting && (
              <div className="absolute inset-0 z-10 flex items-end justify-end p-1.5 sm:items-center sm:justify-center sm:p-0 sm:bg-black/45 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                <div className="flex items-center gap-1 bg-black/55 backdrop-blur-xs p-1 rounded-lg sm:bg-transparent sm:backdrop-blur-none sm:p-0 sm:gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRetakeSlot(slotIndex);
                  }}
                  title="Foto ulang slot ini"
                  className="p-1.5 bg-white text-zinc-900 rounded-md hover:bg-[#ffe169] transition-colors"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
                <label
                  onClick={(e) => e.stopPropagation()}
                  title="Ganti dari galeri perangkat"
                  className="p-1.5 bg-white text-zinc-900 rounded-md hover:bg-[#ffe169] transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onUploadToSlot(slotIndex, file);
                      e.target.value = '';
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClearSlot(slotIndex);
                  }}
                  title="Hapus foto slot ini"
                  className="p-1.5 bg-white text-rose-600 rounded-md hover:bg-rose-50 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1 p-2 text-center">
            {!isExporting ? (
              <div className="flex flex-col items-center gap-1.5">
                <span className={`text-[11px] font-mono tabular-nums opacity-50 ${frame.isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  #{slotIndex + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRetakeSlot(slotIndex);
                    }}
                    className="px-2 py-1 text-[10px] font-semibold bg-white/90 text-zinc-900 border border-zinc-300 rounded hover:bg-[#ffe169] transition-colors"
                  >
                    Jepret
                  </button>
                  <label
                    onClick={(e) => e.stopPropagation()}
                    className="px-2 py-1 text-[10px] font-semibold bg-white/90 text-zinc-900 border border-zinc-300 rounded hover:bg-[#ffe169] transition-colors cursor-pointer"
                  >
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onUploadToSlot(slotIndex, file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>
            ) : (
              <span className="text-[10px] font-mono opacity-30">#{slotIndex + 1}</span>
            )}
          </div>
        )}
      </div>
    );
  };

  const formattedDate = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const hasInlineBestCoupleTicker =
    frame.interactiveType === 'best-couple-news' &&
    (layout.type === 'bento-1-2' || layout.type === 'bento-1-3');

  const renderGridBody = () => {
    if (layout.type === 'bento-1-2') {
      return (
        <div className={`grid grid-cols-2 ${gapClass}`}>
          {renderSlot(0, 'col-span-2 aspect-[16/10]')}
          {hasInlineBestCoupleTicker && (
            <div className="col-span-2">
              <BestCoupleTickerBar meta={frameMeta} formattedDate={formattedDate} />
            </div>
          )}
          {renderSlot(1)}
          {renderSlot(2)}
        </div>
      );
    }

    if (layout.type === 'bento-1-3') {
      return (
        <div className={`grid grid-cols-3 ${gapClass}`}>
          {renderSlot(0, 'col-span-3 aspect-[16/10]')}
          {hasInlineBestCoupleTicker && (
            <div className="col-span-3">
              <BestCoupleTickerBar meta={frameMeta} formattedDate={formattedDate} />
            </div>
          )}
          {renderSlot(1)}
          {renderSlot(2)}
          {renderSlot(3)}
        </div>
      );
    }

    if (layout.cols === 2) {
      return (
        <div className={`grid grid-cols-2 ${gapClass}`}>
          {Array.from({ length: totalSlots }, (_, idx) => renderSlot(idx))}
        </div>
      );
    }

    return (
      <div className={`flex flex-col ${gapClass}`}>
        {Array.from({ length: totalSlots }, (_, idx) => renderSlot(idx))}
      </div>
    );
  };

  const hasExtraBottomPad =
    frame.decorType === 'receipt' ||
    frame.decorType === 'concert-vip' ||
    frame.decorType === 'cinema' ||
    frame.decorType === 'digicam' ||
    frame.decorType === 'autumn-scrapbook';

  const isAutumnCollage = frame.interactiveType === 'autumn-collage';
  const autumnTheme = AUTUMN_COLLAGE_THEMES[frameMeta?.collageMood] || AUTUMN_COLLAGE_THEMES.autumn;

  const stripBody = (
    <div
      className={`relative z-10 flex flex-col gap-3 ${
        frame.hasInnerPlate
          ? 'bg-white/95 p-3 rounded-lg border border-zinc-900/15'
          : ''
      } ${frame.decorType === 'autumn-scrapbook' ? 'pt-6 px-1.5' : ''} ${
        isAutumnCollage
          ? 'frame-pattern-tweed-mat pt-8 px-3.5 pb-4 mx-2.5 mt-4 mb-16 shadow-md'
          : ''
      }`}
    >
      {/* Header Title or Interactive Frame Top Chrome */}
      {frame.interactiveType ? (
        <InteractiveFrameTop
          frame={frame}
          meta={frameMeta || {}}
          onUpdateMeta={onUpdateFrameMeta}
          formattedDate={formattedDate}
          isExporting={isExporting}
        />
      ) : (
        <div
          className={`flex flex-col gap-0.5 text-center ${
            frame.isEditorialNewspaper ? 'border-b-2 border-[#2c3041] pb-2' : ''
          } ${frame.decorType === 'receipt' ? 'border-b border-dashed border-zinc-400 pb-2 pt-2' : ''} ${
            frame.decorType === 'cinema' ? 'border-b-2 border-dotted border-[#991b1b]/60 pb-2 pt-2' : ''
          } ${frame.decorType === 'concert-vip' || frame.decorType === 'digicam' ? 'pt-2' : ''}`}
        >
          {frame.id === 'story-of-love' ? (
            <div className="mx-auto px-4 py-1 border border-[#fecdd3]/75 bg-[#5f0d18] rounded-sm outline outline-1 outline-[#fecdd3]/40 outline-offset-2">
              <span className="font-serif italic text-xs font-semibold tracking-wide text-[#fff1f2]">
                {stripTitle || 'Story Of Love'}
              </span>
            </div>
          ) : (
            <div className={`text-xs font-extrabold tracking-[0.18em] uppercase leading-tight ${fontClassMap[frame.fontStyle]}`}>
              {stripTitle || layout.defaultTitle}
            </div>
          )}
          {stripSubtitle && (
            <div className={`text-[10px] tracking-wide ${frame.subTextClass}`}>
              {stripSubtitle}
            </div>
          )}
        </div>
      )}

      {/* Dual Mode Column Header */}
      {isDualMode && layout.supportsDual && (
        <div className={`grid grid-cols-2 text-center text-[10px] font-bold tracking-wide border-b pb-1 ${resolvedTheme.isDark ? 'border-zinc-700' : 'border-zinc-900/20'}`}>
          <span className="truncate px-1">{!swapLayout ? (myName || 'Anda') : (friendName || 'Teman')}</span>
          <span className="truncate px-1">{!swapLayout ? (friendName || 'Teman') : (myName || 'Anda')}</span>
        </div>
      )}

      {/* Photo Grid */}
      {renderGridBody()}

      {/* Footer Stamp or Interactive Frame Bottom Chrome */}
      {frame.interactiveType ? (
        <InteractiveFrameBottom
          frame={{ ...frame, hasInlineTicker: hasInlineBestCoupleTicker }}
          meta={frameMeta || {}}
          onUpdateMeta={onUpdateFrameMeta}
          formattedDate={formattedDate}
          showDateStamp={showDateStamp}
          isExporting={isExporting}
        />
      ) : (
        <div className={`flex items-center justify-between text-[10px] font-mono ${hasExtraBottomPad ? 'pt-5' : 'pt-1'} ${frame.subTextClass}`}>
          <span className="font-semibold tracking-wider">SNAPPOP STUDIO</span>
          {showDateStamp && <span className="tabular-nums">{formattedDate}</span>}
        </div>
      )}
    </div>
  );

  const allStrokes = draftStroke ? [...doodleStrokes, draftStroke] : doodleStrokes;

  return (
    <div
      ref={stripRef}
      onClick={() => onSelectSticker(null)}
      style={
        isOverlayExport
          ? { background: 'transparent', borderColor: 'transparent', boxShadow: 'none' }
          : isAutumnCollage
            ? { backgroundColor: autumnTheme.bottomBg }
            : undefined
      }
      className={`relative select-none border-2 ${
        frame.interactiveType === 'retro-os' ? 'rounded-sm' : 'rounded-xl'
      } transition-colors duration-200 overflow-hidden ${layout.stripWidthClass} ${
        isOverlayExport ? '' : `shadow-md ${resolvedTheme.containerClass} ${resolvedTheme.patternClass}`
      } ${
        frame.isFilmStrip
          ? 'px-6 py-4'
          : frame.decorType === 'cozy-cafe'
            ? 'pl-6 pr-4 py-4'
            : isAutumnCollage
              ? 'p-3'
              : 'p-4'
      }`}
    >
      {/* Autumn Collage Split Tartan Top + Starry Espresso Bottom + Peeking Postcard & Book Page */}
      {isAutumnCollage && !isOverlayExport && (
        <>
          {/* Top 60% Tartan Plaid Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[60%]"
            style={{
              backgroundColor: autumnTheme.tartanBase,
              backgroundImage: `
                repeating-linear-gradient(90deg, ${autumnTheme.tartanStripeA} 0px, ${autumnTheme.tartanStripeA} 10px, transparent 10px, transparent 22px, ${autumnTheme.tartanStripeB} 22px, ${autumnTheme.tartanStripeB} 26px, transparent 26px, transparent 42px),
                repeating-linear-gradient(0deg, ${autumnTheme.tartanStripeA} 0px, ${autumnTheme.tartanStripeA} 10px, transparent 10px, transparent 22px, ${autumnTheme.tartanCream} 22px, ${autumnTheme.tartanCream} 25px, transparent 25px, transparent 42px)
              `,
            }}
          />

          {/* Bottom 40% Hand-Drawn Doodle Stars on Espresso Brown */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] w-full opacity-80"
            viewBox="0 0 320 260"
            preserveAspectRatio="none"
            fill="none"
          >
            {[
              [22, 48, 0.9, -12], [295, 38, 0.85, 14], [18, 128, 0.95, 8], [298, 122, 0.9, -18],
              [34, 186, 1.0, 12], [92, 198, 0.85, -10], [164, 210, 0.95, 16], [234, 196, 0.85, -15],
              [290, 182, 0.95, 10], [56, 236, 0.9, -8], [130, 244, 0.85, 14], [204, 238, 0.95, -12],
              [274, 240, 0.9, 18], [14, 224, 0.8, 6],
            ].map(([cx, cy, sc, rot], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy}) rotate(${rot}) scale(${sc})`}>
                <path
                  d="M0 -8L2.2 -2.2L8.5 -2.2L3.4 1.6L5.4 7.8L0 4L-5.4 7.8L-3.4 1.6L-8.5 -2.2L-2.2 -2.2Z"
                  stroke={autumnTheme.starColor}
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
              </g>
            ))}
          </svg>

          {/* Top-Left Peeking Vintage Postcard Behind Tweed Mat */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[26px] left-1.5 w-11 h-44 bg-[#f2ead9] border border-[#c8bca4] shadow-xs flex flex-col items-center justify-between py-2 px-1 z-0"
          >
            <div className="w-6 h-8 border border-[#b94a3e]/75 flex items-center justify-center text-[5px] font-mono text-[#b94a3e]/80 text-center leading-tight">
              POST
              <br />
              STAMP
            </div>
            <span className="font-mono text-[8.5px] font-bold tracking-[0.22em] text-[#b94a3e] [writing-mode:vertical-rl] rotate-180">
              POST CARD
            </span>
          </div>

          {/* Right Peeking Vintage Book-Page Column */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[32%] right-2 bottom-[14%] w-7 bg-[#f2ead8] border-l border-[#cbbca3] px-1 py-2 overflow-hidden z-10 shadow-xs"
          >
            <p className="font-serif text-[4.5px] leading-[1.35] text-[#4c3e30]/80 select-none">
              May be they are simply great enough to receive the quiet warmth of afternoon sun. Every page remembers a gentle laugh, a favorite place, and two hands held close through autumn wind.
            </p>
          </div>
        </>
      )}

      {/* Film 35mm Sprocket Holes */}
      {frame.isFilmStrip && !isOverlayExport && (
        <>
          <div className="pointer-events-none absolute inset-y-2 left-1.5 w-2.5 flex flex-col justify-between py-1">
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i} className="w-2.5 h-3.5 rounded-[2px] bg-[#faf9f6]/85 block" />
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-2 right-1.5 w-2.5 flex flex-col justify-between py-1">
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i} className="w-2.5 h-3.5 rounded-[2px] bg-[#faf9f6]/85 block" />
            ))}
          </div>
        </>
      )}

      {/* Boarding Pass Ticket Notches */}
      {frame.interactiveType === 'boarding-pass' && !isOverlayExport && (
        <>
          <span className="pointer-events-none absolute -left-2.5 bottom-[74px] w-5 h-5 rounded-full bg-[#f1efe9] border border-zinc-800 z-20" />
          <span className="pointer-events-none absolute -right-2.5 bottom-[74px] w-5 h-5 rounded-full bg-[#f1efe9] border border-zinc-800 z-20" />
        </>
      )}

      {/* Daylight Newsprint Lyric Background Columns */}
      {frame.interactiveType === 'daylight-news' && !isOverlayExport && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-20 bottom-14 grid grid-cols-2 gap-3 text-[7px] leading-[1.45] font-serif text-zinc-900/20 overflow-hidden select-none text-justify"
        >
          <p>
            My love was as cruel as the cities I lived in. Everyone looked worse in the light. There are so many lines that I&apos;ve crossed unforgiven. I&apos;ll tell you the truth, but never goodbye. I don&apos;t wanna look at anything else now that I saw you. I don&apos;t wanna think of anything else now that I thought of you. I&apos;ve been sleeping so long in a twenty-year dark night and now I see daylight, I only see daylight.
          </p>
          <p>
            Luck of the draw only draws the unlucky. And so I became the butt of the joke. I wounded the good and I trusted the wicked. Clearing the air, I breathed in the smoke. Maybe you ran with the wolves and refused to settle down. Maybe I&apos;ve stormed out of every single room in this town. Now I see daylight, I only see daylight, golden like daylight.
          </p>
        </div>
      )}

      <div className={isOverlayExport ? 'opacity-0 pointer-events-none' : ''}>
        {stripBody}
      </div>

      {/* Layered Scrapbook / Collage Frame Overlays (z-20 so they overlap borders authentically) */}
      <FrameDecorations decorType={frame.decorType} frameMeta={frameMeta} />

      {/* Draggable Stickers Layer (z-30) */}
      <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden">
        {stickers.map((sticker) => {
          const isSelected = !isExporting && !isDrawingMode && sticker.id === selectedStickerId;
          return (
            <div
              key={sticker.id}
              onPointerDown={(e) => {
                if (isDrawingMode) return;
                handleStickerPointerDown(e, sticker);
              }}
              onClick={(e) => e.stopPropagation()}
              style={{
                left: `${sticker.x}%`,
                top: `${sticker.y}%`,
                zIndex: sticker.zIndex || 10,
                transform: `translate(-50%, -50%) rotate(${sticker.rotation || 0}deg) scaleX(${sticker.flipX ? -1 : 1})`,
              }}
              className={`absolute ${
                isDrawingMode ? 'pointer-events-none' : 'pointer-events-auto cursor-grab active:cursor-grabbing'
              } touch-none transition-shadow ${
                isSelected ? 'ring-2 ring-[#e11d48] ring-offset-2 rounded-md bg-white/10' : ''
              }`}
            >
              <StickerArt sticker={sticker} />
            </div>
          );
        })}
      </div>

      {/* Freehand Doodle SVG Layer (z-40, visible in both normal & GIF overlay exports) */}
      <div
        ref={doodleLayerRef}
        onPointerDown={handleDoodlePointerDown}
        onPointerMove={handleDoodlePointerMove}
        onPointerUp={finishDoodleStroke}
        onPointerCancel={finishDoodleStroke}
        onClick={(e) => {
          if (isDrawingMode) e.stopPropagation();
        }}
        className={`absolute inset-0 z-40 overflow-hidden ${
          isDrawingMode && !isExporting
            ? 'pointer-events-auto cursor-crosshair touch-none'
            : 'pointer-events-none'
        }`}
      >
        {allStrokes.length > 0 && (
          <svg
            className="w-full h-full block"
            viewBox={`0 0 ${svgSize.width} ${svgSize.height}`}
            fill="none"
          >
            {allStrokes.map((stroke) => (
              <path
                key={stroke.id}
                d={buildSmoothSvgPath(stroke.points, svgSize.width, svgSize.height)}
                stroke={stroke.color}
                strokeWidth={stroke.width}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            ))}
          </svg>
        )}

        {isDrawingMode && !isExporting && (
          <div className="pointer-events-none absolute top-2 inset-x-0 flex justify-center">
            <span className="px-2.5 py-0.5 rounded-full bg-zinc-900/85 text-white text-[10px] font-semibold tracking-wide shadow-xs">
              Mode Coret Aktif · Gambar di sini
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
