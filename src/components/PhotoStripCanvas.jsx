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

  const stripBody = (
    <div
      className={`relative z-10 flex flex-col gap-3 ${
        frame.hasInnerPlate
          ? 'bg-white/95 p-3 rounded-lg border border-zinc-900/15'
          : ''
      } ${frame.decorType === 'autumn-scrapbook' ? 'pt-6 px-1.5' : ''}`}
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
          : undefined
      }
      className={`relative select-none border-2 ${
        frame.interactiveType === 'retro-os' ? 'rounded-sm' : 'rounded-xl'
      } transition-colors duration-200 overflow-hidden ${layout.stripWidthClass} ${
        isOverlayExport ? '' : `shadow-md ${resolvedTheme.containerClass} ${resolvedTheme.patternClass}`
      } ${
        frame.isFilmStrip ? 'px-6 py-4' : frame.decorType === 'cozy-cafe' ? 'pl-6 pr-4 py-4' : 'p-4'
      }`}
    >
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
