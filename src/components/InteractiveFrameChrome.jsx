import {
  Heart,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Plane,
  Pencil,
  Check,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  BOARDING_STAMPS,
  CHAT_REACTIONS,
  POLAROID_MOODS,
  MUSIC_THEMES,
  CHAT_STYLES,
  OS_THEMES,
  MAG_THEMES,
  HOLO_THEMES,
  COUPLE_BOW_THEMES,
  LYRIC_PAPER_THEMES,
  AUTUMN_COLLAGE_THEMES,
} from '../data/interactiveFrameThemes';

function VintageAsterisk({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2V22M2 12H22M4.9 4.9L19.1 19.1M19.1 4.9L4.9 19.1"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
    </svg>
  );
}

function MiniRibbonIcon({ className = 'w-6 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 36 22" fill="none">
      <path
        d="M16 11C12 5 5 3 3 7C1.5 10 3 15 6 16C10 17 13.5 14 16 11Z"
        fill="#a1a1aa"
        stroke="#27272a"
        strokeWidth="1.4"
      />
      <path
        d="M20 11C24 5 31 3 33 7C34.5 10 33 15 30 16C26 17 22.5 14 20 11Z"
        fill="#a1a1aa"
        stroke="#27272a"
        strokeWidth="1.4"
      />
      <rect x="15.5" y="8" width="5" height="6" rx="2" fill="#52525b" stroke="#18181b" strokeWidth="1.3" />
    </svg>
  );
}

export function BestCoupleTickerBar({ meta, formattedDate }) {
  const monthYear = (formattedDate || 'FEB 2026').toUpperCase();
  return (
    <div className="w-full bg-[#18181b] text-[#f5f1e6] px-2 py-1 flex items-center justify-between gap-1 text-[7.5px] font-mono font-semibold tracking-wider uppercase">
      <span className="truncate">{meta?.coupleVolume || 'VOL. 2, NO. 2026'}</span>
      <span className="shrink-0 opacity-85">✳</span>
      <span className="truncate">{monthYear}</span>
      <span className="shrink-0 opacity-85">✳</span>
      <span className="truncate">{meta?.coupleEdition || 'SPECIAL EDITION'}</span>
    </div>
  );
}

function formatTrackTime(progressPercent) {
  const totalSec = 204; // 3:24
  const current = Math.round((Math.max(0, Math.min(100, progressPercent)) / 100) * totalSec);
  const mins = Math.floor(current / 60);
  const secs = String(current % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function InteractiveFrameTop({
  frame,
  meta,
  onUpdateMeta,
  formattedDate,
  isExporting,
}) {
  const type = frame.interactiveType;

  if (type === 'music-player') {
    const t = MUSIC_THEMES[meta.musicTheme] || MUSIC_THEMES.midnight;
    return (
      <div className="flex items-center justify-between text-[10px] font-mono tracking-wider pb-0.5">
        <span className="inline-flex items-center gap-1.5 font-semibold uppercase">
          <Volume2 className="w-3 h-3" style={{ color: t.accent }} />
          NOW PLAYING
        </span>
        <span className={`tabular-nums ${t.subText}`}>STEREO · HI-FI</span>
      </div>
    );
  }

  if (type === 'boarding-pass') {
    return (
      <div className="flex flex-col gap-1.5 border-b border-dashed border-zinc-400 pb-2">
        <div className="flex items-center justify-between text-[9px] font-mono tracking-widest text-zinc-500">
          <span>SNAPPOP AIRLINES</span>
          <span>BOARDING PASS</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="font-mono text-lg font-extrabold tracking-tight leading-none text-zinc-950">
              {(meta.bpFrom || 'CGK').toUpperCase()}
            </span>
            <span className="text-[8px] font-mono text-zinc-500 mt-0.5">ORIGIN</span>
          </div>

          <div className="flex-1 flex items-center gap-1 px-1">
            <span className="h-[1px] flex-1 border-t border-dashed border-zinc-400" />
            <Plane className="w-3.5 h-3.5 text-zinc-900 shrink-0" />
            <span className="h-[1px] flex-1 border-t border-dashed border-zinc-400" />
          </div>

          <div className="flex flex-col text-right">
            <span className="font-mono text-lg font-extrabold tracking-tight leading-none text-zinc-950">
              {(meta.bpTo || 'TYO').toUpperCase()}
            </span>
            <span className="text-[8px] font-mono text-zinc-500 mt-0.5">DEST</span>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'chat-bubble') {
    const style = CHAT_STYLES[meta.chatStyle] || CHAT_STYLES.imsg;
    const cycleStyle = (e) => {
      e.stopPropagation();
      if (isExporting) return;
      const keys = Object.keys(CHAT_STYLES);
      const next = keys[(keys.indexOf(meta.chatStyle) + 1) % keys.length];
      onUpdateMeta({ chatStyle: next });
    };

    return (
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={cycleStyle}
          title={isExporting ? undefined : 'Klik untuk ganti tema chat'}
          className={`w-full flex items-center justify-between border-b pb-1.5 text-left ${style.headerBorder} ${
            isExporting ? 'pointer-events-none' : 'cursor-pointer'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="w-5 h-5 rounded-full bg-gradient-to-br from-rose-400 to-amber-300 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
              {(meta.chatContact || 'B').slice(0, 1).toUpperCase()}
            </span>
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] font-bold leading-tight truncate">
                {meta.chatContact || 'Bestie ♡'}
              </span>
              <span className={`text-[9px] leading-tight ${style.subText}`}>Aktif sekarang</span>
            </div>
          </div>
          <span className={`text-[9px] font-mono ${style.subText}`}>iMessage</span>
        </button>

        {meta.chatTopMsg && (
          <div className="flex justify-start">
            <div
              className={`max-w-[86%] px-2.5 py-1.5 rounded-2xl rounded-bl-sm text-[11px] font-medium leading-snug ${style.incomingBg}`}
            >
              {meta.chatTopMsg}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (type === 'retro-os') {
    const t = OS_THEMES[meta.osTheme] || OS_THEMES.classic;
    const cycleTheme = (e) => {
      e.stopPropagation();
      if (isExporting) return;
      const keys = Object.keys(OS_THEMES);
      const next = keys[(keys.indexOf(meta.osTheme) + 1) % keys.length];
      onUpdateMeta({ osTheme: next });
    };

    return (
      <div className="-mx-1.5 -mt-1.5 flex flex-col gap-1">
        <div
          onClick={cycleTheme}
          title={isExporting ? undefined : 'Klik title bar untuk ganti warna OS'}
          className={`flex items-center justify-between px-2 py-1 rounded-sm ${t.titleBar} ${
            isExporting ? '' : 'cursor-pointer'
          }`}
        >
          <span className="text-[10px] font-mono font-bold truncate pr-2">
            {meta.osWindowTitle || 'core_memory_2026.exe'}
          </span>
          <div className="flex items-center gap-0.5 shrink-0">
            {['_', '□', '×'].map((sym) => (
              <span
                key={sym}
                className="w-3.5 h-3.5 bg-[#d4d0c8] text-zinc-900 border border-zinc-700 text-[9px] font-bold flex items-center justify-center leading-none"
              >
                {sym}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2.5 px-1 text-[9px] font-mono opacity-80 border-b border-zinc-400/70 pb-1">
          <span>File</span>
          <span>Edit</span>
          <span>Filter</span>
          <span className="ml-auto tabular-nums">{formattedDate}</span>
        </div>
      </div>
    );
  }

  if (type === 'magazine') {
    const t = MAG_THEMES[meta.magTheme] || MAG_THEMES.ivory;
    const cycleTheme = (e) => {
      e.stopPropagation();
      if (isExporting) return;
      const keys = Object.keys(MAG_THEMES);
      const next = keys[(keys.indexOf(meta.magTheme) + 1) % keys.length];
      onUpdateMeta({ magTheme: next });
    };

    return (
      <button
        type="button"
        onClick={cycleTheme}
        title={isExporting ? undefined : 'Klik masthead untuk ganti warna edisi'}
        className={`w-full flex flex-col items-center text-center border-b pb-1.5 ${t.rule} ${
          isExporting ? 'pointer-events-none' : 'cursor-pointer'
        }`}
      >
        <div className={`w-full flex items-center justify-between text-[8px] font-mono uppercase tracking-widest ${t.subText}`}>
          <span>VOL. 26</span>
          <span>{formattedDate}</span>
        </div>
        <div className="font-serif text-[32px] sm:text-[36px] font-bold tracking-[0.12em] leading-none mt-0.5 uppercase">
          {meta.magMasthead || 'MUSE'}
        </div>
      </button>
    );
  }

  if (type === 'polaroid') {
    return (
      <div className="flex items-center justify-between text-[9px] font-mono tracking-widest text-zinc-400 -mb-1">
        <span>INSTANT 600</span>
        <span className="tabular-nums">{formattedDate}</span>
      </div>
    );
  }

  if (type === 'id-card') {
    const t = HOLO_THEMES[meta.idHoloTheme] || HOLO_THEMES.silver;
    return (
      <div className="flex flex-col items-center gap-1.5">
        {/* Lanyard Slot Cutout */}
        <div className="w-12 h-2.5 rounded-full bg-[#f1efe9] border border-zinc-800/40 shadow-inner" />
        <div className="w-full flex items-center justify-between border-b border-zinc-900/20 pb-1">
          <span className="text-[10px] font-mono font-extrabold tracking-widest uppercase" style={{ color: t.accent }}>
            {meta.idClub || 'BESTIE CLUB'}
          </span>
          <span className="text-[9px] font-mono font-semibold text-zinc-700">
            PASS · 2026
          </span>
        </div>
      </div>
    );
  }

  if (type === 'best-couple-news') {
    const cycleBow = (e) => {
      e.stopPropagation();
      if (isExporting) return;
      const keys = Object.keys(COUPLE_BOW_THEMES);
      const next = keys[(keys.indexOf(meta.coupleBowTheme) + 1) % keys.length];
      onUpdateMeta({ coupleBowTheme: next });
    };

    return (
      <div className="flex flex-col gap-1.5">
        {/* Top Masthead Box: Ribbon | * Brand * | Ribbon */}
        <button
          type="button"
          onClick={cycleBow}
          title={isExporting ? undefined : 'Klik masthead untuk ganti warna pita gingham'}
          className={`w-full grid grid-cols-[44px_1fr_44px] items-center border-y border-zinc-900 py-1 ${
            isExporting ? 'pointer-events-none' : 'cursor-pointer'
          }`}
        >
          <div className="flex items-center justify-center border-r border-zinc-900 pr-1">
            <MiniRibbonIcon className="w-6 h-3.5" />
          </div>
          <div className="flex items-center justify-center gap-1.5 px-1 min-w-0">
            <VintageAsterisk className="w-2.5 h-2.5 shrink-0 text-zinc-900" />
            <span className="font-serif font-extrabold text-[13px] tracking-wide truncate text-zinc-950">
              {meta.coupleBrand || 'Snappop'}
            </span>
            <VintageAsterisk className="w-2.5 h-2.5 shrink-0 text-zinc-900" />
          </div>
          <div className="flex items-center justify-center border-l border-zinc-900 pl-1">
            <MiniRibbonIcon className="w-6 h-3.5" />
          </div>
        </button>

        {/* Big Overlapping Editorial Headline: Script "Best Couple" + Bold "OF THE WEEK" */}
        <div className="relative flex items-center justify-between gap-1 pt-0.5 pb-1 border-b-2 border-zinc-900">
          <VintageAsterisk className="w-4 h-4 shrink-0 text-zinc-900" />
          <div className="flex flex-col items-center text-center leading-none min-w-0 flex-1">
            <span className="font-script text-[32px] sm:text-[36px] text-zinc-950 leading-[0.72] relative z-10 -mb-1.5 pr-1">
              {meta.coupleScript || 'Best Couple'}
            </span>
            <span className="font-serif text-[20px] sm:text-[22px] font-black tracking-tight uppercase text-zinc-950 leading-none">
              {meta.coupleHeadline || 'OF THE WEEK'}
            </span>
          </div>
          <VintageAsterisk className="w-4 h-4 shrink-0 text-zinc-900" />
        </div>
      </div>
    );
  }

  if (type === 'daylight-news') {
    const t = LYRIC_PAPER_THEMES[meta.lyricPaperTheme] || LYRIC_PAPER_THEMES.cream;
    const cyclePaper = (e) => {
      e.stopPropagation();
      if (isExporting) return;
      const keys = Object.keys(LYRIC_PAPER_THEMES);
      const next = keys[(keys.indexOf(meta.lyricPaperTheme) + 1) % keys.length];
      onUpdateMeta({ lyricPaperTheme: next });
    };

    return (
      <button
        type="button"
        onClick={cyclePaper}
        title={isExporting ? undefined : 'Klik koran untuk ganti nuansa kertas'}
        className={`w-full flex flex-col gap-1 text-center ${
          isExporting ? 'pointer-events-none' : 'cursor-pointer'
        }`}
      >
        <div className={`flex items-center justify-between text-[8px] font-serif italic border-b pb-0.5 ${t.rule} ${t.subText}`}>
          <span>{meta.lyricVolume || 'Vol. 7 No. 18'}</span>
          <span className="font-semibold not-italic uppercase tracking-widest">Special Edition</span>
        </div>
        <div className="font-serif text-[28px] sm:text-[32px] font-bold tracking-[0.14em] leading-none uppercase py-0.5">
          {meta.lyricTitle || 'DAYLIGHT'}
        </div>
        <div className={`flex items-center justify-between text-[8px] font-mono border-y py-0.5 ${t.rule} ${t.subText}`}>
          <span className="truncate">{meta.lyricArtist || 'Special Edition'}</span>
          <span className="tabular-nums shrink-0">{formattedDate}</span>
        </div>
      </button>
    );
  }

  return null;
}

export function InteractiveFrameBottom({
  frame,
  meta,
  onUpdateMeta,
  formattedDate,
  showDateStamp,
  isExporting,
}) {
  const type = frame.interactiveType;

  if (type === 'music-player') {
    const t = MUSIC_THEMES[meta.musicTheme] || MUSIC_THEMES.midnight;
    const handleBarClick = (e) => {
      e.stopPropagation();
      if (isExporting) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const pct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
      onUpdateMeta({ musicProgress: Math.max(5, Math.min(98, pct)) });
    };

    return (
      <div className="flex flex-col gap-2 pt-1">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-bold leading-tight truncate">
              {meta.musicTitle || 'Golden Hour'}
            </div>
            <div className={`text-[10px] truncate ${t.subText}`}>
              {meta.musicArtist || 'Besties Playlist'}
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!isExporting) onUpdateMeta({ musicLiked: !meta.musicLiked });
            }}
            title={isExporting ? undefined : 'Klik untuk suka / batal suka'}
            className={`p-1 rounded-full transition-transform ${
              isExporting ? 'pointer-events-none' : 'hover:scale-110 active:scale-95'
            }`}
          >
            <Heart
              className="w-4 h-4"
              style={{
                color: meta.musicLiked ? t.accent : 'currentColor',
                fill: meta.musicLiked ? t.accent : 'none',
              }}
            />
          </button>
        </div>

        {/* Clickable Scrub Bar */}
        <div className="flex flex-col gap-1">
          <div
            onClick={handleBarClick}
            title={isExporting ? undefined : 'Klik garis durasi untuk geser waktu lagu'}
            className={`relative h-1.5 w-full rounded-full ${t.barTrack} ${
              isExporting ? '' : 'cursor-pointer'
            }`}
          >
            <div
              className={`h-full rounded-full ${t.barFill} relative`}
              style={{ width: `${meta.musicProgress ?? 42}%` }}
            >
              <span
                className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2.5 h-2.5 rounded-full ${t.barFill}`}
              />
            </div>
          </div>
          <div className={`flex items-center justify-between text-[9px] font-mono tabular-nums ${t.subText}`}>
            <span>{formatTrackTime(meta.musicProgress ?? 42)}</span>
            <span>3:24</span>
          </div>
        </div>

        {/* Playback Controls + Soundwave Code */}
        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-center gap-2.5">
            <SkipBack className="w-3.5 h-3.5 opacity-80" />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (!isExporting) onUpdateMeta({ musicIsPlaying: !meta.musicIsPlaying });
              }}
              title={isExporting ? undefined : 'Putar / Jeda'}
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform ${t.playBtn} ${
                isExporting ? 'pointer-events-none' : 'hover:scale-105 active:scale-95'
              }`}
            >
              {meta.musicIsPlaying ? (
                <Pause className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              )}
            </button>
            <SkipForward className="w-3.5 h-3.5 opacity-80" />
          </div>

          {/* Decorative Scannable Soundwave Code */}
          <svg className="w-24 h-5 opacity-85" viewBox="0 0 120 24" fill="none">
            {[
              6, 12, 18, 9, 20, 14, 7, 19, 11, 22, 15, 8, 17, 12, 20, 9, 14, 18, 10, 6,
            ].map((h, idx) => (
              <rect
                key={idx}
                x={idx * 6 + 1}
                y={(24 - h) / 2}
                width="3"
                height={h}
                rx="1.5"
                fill={t.waveColor}
              />
            ))}
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'boarding-pass') {
    const stamp = BOARDING_STAMPS[(meta.bpStampIndex || 0) % BOARDING_STAMPS.length];
    return (
      <div className="relative flex flex-col gap-2 border-t border-dashed border-zinc-400 pt-2">
        <div className="grid grid-cols-3 gap-1 text-[9px] font-mono">
          <div>
            <span className="block text-[7px] text-zinc-500">PASSENGER</span>
            <span className="font-bold text-zinc-900 truncate block">
              {(meta.bpPassenger || 'SNAPPOP VIP').toUpperCase()}
            </span>
          </div>
          <div className="text-center">
            <span className="block text-[7px] text-zinc-500">SEAT</span>
            <span className="font-bold text-zinc-900">{(meta.bpSeat || '14A').toUpperCase()}</span>
          </div>
          <div className="text-right">
            <span className="block text-[7px] text-zinc-500">DATE</span>
            <span className="font-bold text-zinc-900 tabular-nums">{showDateStamp ? formattedDate : 'OPEN'}</span>
          </div>
        </div>

        {/* Barcode + Interactive Ink Stamp */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <svg className="flex-1 h-6 opacity-85" viewBox="0 0 160 24" fill="none">
            {[
              [0, 3], [5, 1.5], [8, 4], [14, 2], [18, 1.5], [22, 3.5], [28, 2], [32, 4],
              [38, 1.5], [42, 3], [48, 2], [52, 1.5], [56, 4], [62, 2.5], [67, 1.5], [71, 3],
              [77, 4], [83, 1.5], [87, 2.5], [92, 3.5], [98, 2], [103, 1.5], [107, 4],
              [113, 2], [118, 3], [124, 1.5], [128, 3.5], [134, 2], [139, 4], [145, 2], [150, 3],
            ].map(([x, w], i) => (
              <rect key={i} x={x} y="0" width={w} height="24" fill="#18181b" />
            ))}
          </svg>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!isExporting) {
                onUpdateMeta({ bpStampIndex: ((meta.bpStampIndex || 0) + 1) % BOARDING_STAMPS.length });
              }
            }}
            title={isExporting ? undefined : 'Klik stempel untuk ganti cap'}
            style={{ color: stamp.color, borderColor: stamp.color }}
            className={`px-2 py-0.5 border-2 rounded-xs font-mono text-[8px] font-extrabold tracking-wider -rotate-6 shrink-0 bg-white/60 ${
              isExporting ? 'pointer-events-none' : 'cursor-pointer hover:scale-105 transition-transform'
            }`}
          >
            {stamp.label}
          </button>
        </div>
      </div>
    );
  }

  if (type === 'chat-bubble') {
    const style = CHAT_STYLES[meta.chatStyle] || CHAT_STYLES.imsg;
    const reaction = CHAT_REACTIONS[(meta.chatReactionIndex || 0) % CHAT_REACTIONS.length];

    return (
      <div className="flex flex-col gap-1.5 pt-0.5">
        <div className="flex justify-end items-end gap-1 relative">
          <div className="relative max-w-[88%]">
            <div
              className={`px-2.5 py-1.5 rounded-2xl rounded-br-sm text-[11px] font-medium leading-snug ${style.outgoingBg}`}
            >
              {meta.chatBottomMsg || 'lucu banget hasilnya!! 🥹'}
            </div>

            {/* Interactive Tapback Reaction */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (!isExporting) {
                  onUpdateMeta({
                    chatReactionIndex: ((meta.chatReactionIndex || 0) + 1) % CHAT_REACTIONS.length,
                  });
                }
              }}
              title={isExporting ? undefined : 'Klik reaksi untuk ganti emoji'}
              className={`absolute -top-2.5 -left-3 w-6 h-6 rounded-full bg-white text-zinc-900 border border-zinc-200 shadow-xs flex items-center justify-center text-[11px] font-bold ${
                isExporting ? 'pointer-events-none' : 'cursor-pointer hover:scale-110 transition-transform'
              }`}
            >
              {reaction}
            </button>
          </div>
        </div>
        <div className={`flex items-center justify-between text-[9px] font-mono ${style.subText}`}>
          <span>SNAPPOP STUDIO</span>
          <span>{showDateStamp ? `Dibaca · ${formattedDate}` : 'Dibaca barusan'}</span>
        </div>
      </div>
    );
  }

  if (type === 'retro-os') {
    const replies = ['Simpan selamanya?', 'Tersimpan di hati ✓', 'Core Memory ★'];
    const cycleReply = (e) => {
      e.stopPropagation();
      if (isExporting) return;
      const idx = replies.indexOf(meta.osPopupReply);
      const next = replies[(idx + 1) % replies.length];
      onUpdateMeta({ osPopupReply: next });
    };

    return (
      <div className="flex flex-col gap-1.5 pt-0.5">
        {meta.osPopupVisible ? (
          <div className="bg-[#ece9d8] border-2 border-zinc-800 p-2 flex items-center justify-between gap-2 shadow-xs">
            <div className="min-w-0">
              <div className="text-[9px] font-mono font-bold text-zinc-900 truncate">
                {meta.osPopupReply || 'Simpan selamanya?'}
              </div>
              <div className="text-[8px] font-mono text-zinc-600">snappop_os.dll</div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={cycleReply}
                className={`px-2 py-0.5 bg-[#d4d0c8] border border-zinc-800 text-[9px] font-mono font-bold text-zinc-900 ${
                  isExporting ? 'pointer-events-none' : 'hover:bg-white cursor-pointer'
                }`}
              >
                OK
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isExporting) onUpdateMeta({ osPopupVisible: false });
                }}
                className={`px-1.5 py-0.5 bg-[#d4d0c8] border border-zinc-800 text-[9px] font-mono font-bold text-zinc-900 ${
                  isExporting ? 'pointer-events-none' : 'hover:bg-white cursor-pointer'
                }`}
              >
                ×
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-700 border-t border-zinc-400 pt-1">
            <span>SNAPPOP OS 98</span>
            {!isExporting ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateMeta({ osPopupVisible: true });
                }}
                className="underline font-bold cursor-pointer"
              >
                Buka Popup
              </button>
            ) : (
              <span>READY</span>
            )}
          </div>
        )}
      </div>
    );
  }

  if (type === 'magazine') {
    const t = MAG_THEMES[meta.magTheme] || MAG_THEMES.ivory;
    return (
      <div className={`flex items-end justify-between gap-2 border-t pt-2 ${t.rule}`}>
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className={`text-[8px] font-mono font-bold uppercase tracking-widest ${t.accentText}`}>
            COVER STORY
          </span>
          <span className="font-serif text-sm font-bold leading-tight truncate">
            {meta.magHeadline || 'THE GOLDEN ERA'}
          </span>
          <span className={`text-[9px] font-mono tracking-wide truncate ${t.subText}`}>
            {meta.magTeaser || 'EDISI KHUSUS · POTRET HARI INI'}
          </span>
        </div>

        {/* Magazine Issue Barcode */}
        <div className="bg-white text-zinc-900 px-1.5 py-1 border border-zinc-300 shrink-0 flex flex-col items-center">
          <svg className="w-10 h-5" viewBox="0 0 40 18" fill="none">
            {[0, 3, 5, 9, 12, 14, 18, 21, 24, 27, 30, 34, 37].map((x, idx) => (
              <rect key={idx} x={x} y="0" width={idx % 3 === 0 ? 2 : 1} height="18" fill="#18181b" />
            ))}
          </svg>
          <span className="text-[6px] font-mono tracking-widest mt-0.5">ISSN 2026</span>
        </div>
      </div>
    );
  }

  if (type === 'polaroid') {
    const mood = POLAROID_MOODS[(meta.polaroidMoodIndex || 0) % POLAROID_MOODS.length];
    return (
      <div className="pt-3 pb-4 px-1 flex flex-col gap-2">
        <div className="font-serif italic text-lg leading-snug text-zinc-900 text-center">
          {meta.polaroidNote || 'hari ini seru banget!'}
        </div>
        <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500 pt-1">
          <span className="truncate">{meta.polaroidLocation || 'Jakarta · Self Booth'}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!isExporting) {
                onUpdateMeta({
                  polaroidMoodIndex: ((meta.polaroidMoodIndex || 0) + 1) % POLAROID_MOODS.length,
                });
              }
            }}
            title={isExporting ? undefined : 'Klik untuk ganti label momen'}
            className={`font-semibold tracking-wider text-zinc-800 border border-zinc-300 bg-white px-1.5 py-0.5 rounded-xs shrink-0 ${
              isExporting ? 'pointer-events-none' : 'cursor-pointer hover:border-zinc-900'
            }`}
          >
            {mood}
          </button>
        </div>
      </div>
    );
  }

  if (type === 'id-card') {
    const t = HOLO_THEMES[meta.idHoloTheme] || HOLO_THEMES.silver;
    return (
      <div className="flex items-center justify-between gap-2 border-t border-zinc-900/20 pt-2">
        <div className="min-w-0">
          <div className="text-xs font-extrabold tracking-wide text-zinc-900 truncate">
            {(meta.idName || 'NADIA K.').toUpperCase()}
          </div>
          <div className="text-[9px] font-mono text-zinc-700 tabular-nums">
            ID · {meta.idCode || 'SP-2026-08'} {showDateStamp ? `· ${formattedDate}` : ''}
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (!isExporting) onUpdateMeta({ idVerified: !meta.idVerified });
          }}
          title={isExporting ? undefined : 'Klik untuk ubah segel kartu'}
          style={{ borderColor: t.accent, color: t.accent }}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border bg-white/80 text-[9px] font-mono font-bold shrink-0 ${
            isExporting ? 'pointer-events-none' : 'cursor-pointer hover:bg-white'
          }`}
        >
          {meta.idVerified ? (
            <>
              <Check className="w-3 h-3" />
              VERIFIED
            </>
          ) : (
            <>
              <Sparkles className="w-3 h-3" />
              VIP MEMBER
            </>
          )}
        </button>
      </div>
    );
  }

  if (type === 'best-couple-news') {
    const hasInlineTicker =
      frame.hasInlineTicker;
    return (
      <div className="flex flex-col gap-1.5 pt-0.5">
        {!hasInlineTicker && (
          <BestCoupleTickerBar meta={meta} formattedDate={formattedDate} />
        )}
        <p className="font-serif text-[8.5px] leading-[1.35] text-zinc-800 pl-11 pr-0.5 text-justify">
          {meta.coupleQuote ||
            'Cinta tidak selalu tentang hal besar, tetapi tentang dua insan yang saling menguatkan saat lemah dan merayakan kebahagiaan bersama.'}
        </p>
        <div className="flex items-center justify-between border-t border-zinc-900 pt-1 text-[8.5px] font-mono font-semibold text-zinc-900 pl-11">
          <span className="truncate">{meta.coupleHandle || '@snappop_studio'}</span>
          <span className="shrink-0 tracking-wider">PAGE 01</span>
        </div>
      </div>
    );
  }

  if (type === 'daylight-news') {
    const t = LYRIC_PAPER_THEMES[meta.lyricPaperTheme] || LYRIC_PAPER_THEMES.cream;
    return (
      <div className="flex flex-col gap-1 pt-0.5">
        <div className={`grid grid-cols-2 gap-2 border-t pt-1.5 text-[7.5px] font-serif leading-[1.3] opacity-80 text-justify ${t.rule}`}>
          <p>
            I don&apos;t wanna look at anything else now that I saw you. I only see daylight in every quiet frame we keep.
          </p>
          <p>
            Golden light, warm laughter, and a page saved just for us — printed fresh in today&apos;s special edition.
          </p>
        </div>
        <div className={`flex items-center justify-between border-t pt-1 text-[8px] font-mono ${t.rule} ${t.subText}`}>
          <span>SNAPPOP PRESS</span>
          <span>{showDateStamp ? formattedDate : 'SPECIAL EDITION'}</span>
        </div>
      </div>
    );
  }

  return null;
}

export function InteractiveFrameControls({
  frame,
  meta,
  onUpdateMeta,
  onOpenDoodleTab,
  selectedLayout,
  onSelectRecommendedLayout,
}) {
  if (!frame?.interactiveType) return null;
  const type = frame.interactiveType;

  return (
    <div className="bg-[#faf9f6] border border-zinc-200 rounded-xl p-3 flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-zinc-900">
          Atur Bingkai · {frame.name}
        </span>
        <span className="text-[10px] text-zinc-500">
          Bisa diklik langsung di strip
        </span>
      </div>

      {type === 'music-player' && (
        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              maxLength={28}
              value={meta.musicTitle}
              onChange={(e) => onUpdateMeta({ musicTitle: e.target.value })}
              placeholder="Judul lagu"
              className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
            <input
              type="text"
              maxLength={28}
              value={meta.musicArtist}
              onChange={(e) => onUpdateMeta({ musicArtist: e.target.value })}
              placeholder="Nama artis / playlist"
              className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-zinc-600">Warna Kartu</span>
            <div className="flex items-center gap-1.5">
              {Object.entries(MUSIC_THEMES).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onUpdateMeta({ musicTheme: key })}
                  className={`px-2 py-1 rounded-md text-[10px] font-semibold border transition-colors ${
                    meta.musicTheme === key
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {type === 'boarding-pass' && (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              maxLength={4}
              value={meta.bpFrom}
              onChange={(e) => onUpdateMeta({ bpFrom: e.target.value.toUpperCase() })}
              placeholder="Dari (CGK)"
              className="px-2.5 py-1.5 text-xs font-mono uppercase bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
            <input
              type="text"
              maxLength={4}
              value={meta.bpTo}
              onChange={(e) => onUpdateMeta({ bpTo: e.target.value.toUpperCase() })}
              placeholder="Ke (TYO)"
              className="px-2.5 py-1.5 text-xs font-mono uppercase bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
            <input
              type="text"
              maxLength={5}
              value={meta.bpSeat}
              onChange={(e) => onUpdateMeta({ bpSeat: e.target.value.toUpperCase() })}
              placeholder="Kursi"
              className="px-2.5 py-1.5 text-xs font-mono uppercase bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={22}
              value={meta.bpPassenger}
              onChange={(e) => onUpdateMeta({ bpPassenger: e.target.value })}
              placeholder="Nama penumpang"
              className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
            <button
              type="button"
              onClick={() =>
                onUpdateMeta({ bpStampIndex: ((meta.bpStampIndex || 0) + 1) % BOARDING_STAMPS.length })
              }
              className="px-2.5 py-1.5 rounded-lg bg-white border border-zinc-300 hover:border-zinc-900 text-[11px] font-semibold text-zinc-900 whitespace-nowrap"
            >
              Ganti Cap
            </button>
          </div>
        </div>
      )}

      {type === 'chat-bubble' && (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              maxLength={20}
              value={meta.chatContact}
              onChange={(e) => onUpdateMeta({ chatContact: e.target.value })}
              placeholder="Nama kontak"
              className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
            <div className="flex items-center gap-1">
              {Object.entries(CHAT_STYLES).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onUpdateMeta({ chatStyle: key })}
                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-semibold border transition-colors ${
                    meta.chatStyle === key
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200'
                  }`}
                >
                  {item.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
          <input
            type="text"
            maxLength={42}
            value={meta.chatTopMsg}
            onChange={(e) => onUpdateMeta({ chatTopMsg: e.target.value })}
            placeholder="Pesan masuk (atas)"
            className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
          />
          <input
            type="text"
            maxLength={42}
            value={meta.chatBottomMsg}
            onChange={(e) => onUpdateMeta({ chatBottomMsg: e.target.value })}
            placeholder="Pesan balasan (bawah)"
            className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-zinc-600">Reaksi Tapback</span>
            <div className="flex items-center gap-1">
              {CHAT_REACTIONS.map((emoji, idx) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => onUpdateMeta({ chatReactionIndex: idx })}
                  className={`w-7 h-7 rounded-lg text-xs border flex items-center justify-center ${
                    meta.chatReactionIndex === idx
                      ? 'bg-[#ffe169] border-zinc-900 font-bold'
                      : 'bg-white border-zinc-200'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {type === 'retro-os' && (
        <div className="flex flex-col gap-2">
          <input
            type="text"
            maxLength={28}
            value={meta.osWindowTitle}
            onChange={(e) => onUpdateMeta({ osWindowTitle: e.target.value })}
            placeholder="Nama file window (cth: bestie.exe)"
            className="px-2.5 py-1.5 text-xs font-mono bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
          />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {Object.entries(OS_THEMES).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onUpdateMeta({ osTheme: key })}
                  className={`px-2 py-1 rounded-md text-[10px] font-semibold border ${
                    meta.osTheme === key
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onUpdateMeta({ osPopupVisible: !meta.osPopupVisible })}
              className="px-2.5 py-1 rounded-md bg-white border border-zinc-300 text-[10px] font-semibold text-zinc-800 hover:border-zinc-900"
            >
              Popup: {meta.osPopupVisible ? 'Aktif' : 'Sembunyi'}
            </button>
          </div>
        </div>
      )}

      {type === 'magazine' && (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              maxLength={12}
              value={meta.magMasthead}
              onChange={(e) => onUpdateMeta({ magMasthead: e.target.value.toUpperCase() })}
              placeholder="Judul Majalah (MUSE)"
              className="px-2.5 py-1.5 text-xs font-serif font-bold uppercase bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
            <input
              type="text"
              maxLength={26}
              value={meta.magHeadline}
              onChange={(e) => onUpdateMeta({ magHeadline: e.target.value })}
              placeholder="Headline utama"
              className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
          </div>
          <input
            type="text"
            maxLength={36}
            value={meta.magTeaser}
            onChange={(e) => onUpdateMeta({ magTeaser: e.target.value })}
            placeholder="Sub-edisi majalah"
            className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
          />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-600">Edisi Warna</span>
            <div className="flex items-center gap-1.5">
              {Object.entries(MAG_THEMES).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onUpdateMeta({ magTheme: key })}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-semibold border ${
                    meta.magTheme === key
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {type === 'polaroid' && (
        <div className="flex flex-col gap-2">
          <input
            type="text"
            maxLength={36}
            value={meta.polaroidNote}
            onChange={(e) => onUpdateMeta({ polaroidNote: e.target.value })}
            placeholder="Catatan tangan di bagian bawah..."
            className="px-2.5 py-1.5 text-xs font-serif italic bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
          />
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={28}
              value={meta.polaroidLocation}
              onChange={(e) => onUpdateMeta({ polaroidLocation: e.target.value })}
              placeholder="Lokasi / Booth"
              className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
            {onOpenDoodleTab && (
              <button
                type="button"
                onClick={onOpenDoodleTab}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#ffe169] border border-zinc-900 text-[11px] font-semibold text-zinc-900 whitespace-nowrap"
              >
                <Pencil className="w-3 h-3" />
                Coret Bebas
              </button>
            )}
          </div>
        </div>
      )}

      {type === 'id-card' && (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              maxLength={20}
              value={meta.idName}
              onChange={(e) => onUpdateMeta({ idName: e.target.value })}
              placeholder="Nama di kartu"
              className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
            <input
              type="text"
              maxLength={18}
              value={meta.idClub}
              onChange={(e) => onUpdateMeta({ idClub: e.target.value })}
              placeholder="Nama klub / geng"
              className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <input
              type="text"
              maxLength={14}
              value={meta.idCode}
              onChange={(e) => onUpdateMeta({ idCode: e.target.value })}
              placeholder="Kode ID"
              className="w-28 px-2.5 py-1 text-xs font-mono bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
            <div className="flex items-center gap-1">
              {Object.entries(HOLO_THEMES).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onUpdateMeta({ idHoloTheme: key })}
                  className={`px-2 py-1 rounded-md text-[10px] font-semibold border ${
                    meta.idHoloTheme === key
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200'
                  }`}
                >
                  {item.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {type === 'best-couple-news' && (
        <div className="flex flex-col gap-2">
          {selectedLayout && selectedLayout.id !== 'bento-1-2' && onSelectRecommendedLayout && (
            <button
              type="button"
              onClick={() => onSelectRecommendedLayout('bento-1-2')}
              className="w-full py-1.5 px-2.5 rounded-lg bg-[#ffe169] border border-zinc-900 text-[11px] font-semibold text-zinc-900 hover:brightness-95 transition-all"
            >
              Pakai Grid Kolase 1+2 (Persis Referensi Koran)
            </button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              maxLength={22}
              value={meta.coupleScript}
              onChange={(e) => onUpdateMeta({ coupleScript: e.target.value })}
              placeholder="Judul kaligrafi (Best Couple)"
              className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
            <input
              type="text"
              maxLength={22}
              value={meta.coupleHeadline}
              onChange={(e) => onUpdateMeta({ coupleHeadline: e.target.value.toUpperCase() })}
              placeholder="Judul besar (OF THE WEEK)"
              className="px-2.5 py-1.5 text-xs font-serif font-bold uppercase bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              maxLength={18}
              value={meta.coupleBrand}
              onChange={(e) => onUpdateMeta({ coupleBrand: e.target.value })}
              placeholder="Header brand (Snappop)"
              className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
            <input
              type="text"
              maxLength={24}
              value={meta.coupleHandle}
              onChange={(e) => onUpdateMeta({ coupleHandle: e.target.value })}
              placeholder="@username_kamu"
              className="px-2.5 py-1.5 text-xs font-mono bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
          </div>
          <textarea
            rows={2}
            maxLength={160}
            value={meta.coupleQuote}
            onChange={(e) => onUpdateMeta({ coupleQuote: e.target.value })}
            placeholder="Paragraf cerita singkat di bawah koran..."
            className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 resize-none"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-zinc-600">Warna Pita</span>
            <div className="flex items-center gap-1 flex-wrap justify-end">
              {Object.entries(COUPLE_BOW_THEMES).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onUpdateMeta({ coupleBowTheme: key })}
                  className={`px-2 py-1 rounded-md text-[10px] font-semibold border ${
                    meta.coupleBowTheme === key
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200'
                  }`}
                >
                  {item.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {type === 'daylight-news' && (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              maxLength={18}
              value={meta.lyricTitle}
              onChange={(e) => onUpdateMeta({ lyricTitle: e.target.value.toUpperCase() })}
              placeholder="Judul koran (DAYLIGHT)"
              className="px-2.5 py-1.5 text-xs font-serif font-bold uppercase bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
            <input
              type="text"
              maxLength={24}
              value={meta.lyricArtist}
              onChange={(e) => onUpdateMeta({ lyricArtist: e.target.value })}
              placeholder="Subjudul / nama lagu"
              className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <input
              type="text"
              maxLength={18}
              value={meta.lyricVolume}
              onChange={(e) => onUpdateMeta({ lyricVolume: e.target.value })}
              placeholder="Vol. 7 No. 18"
              className="w-28 px-2.5 py-1 text-xs font-mono bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
            <div className="flex items-center gap-1">
              {Object.entries(LYRIC_PAPER_THEMES).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onUpdateMeta({ lyricPaperTheme: key })}
                  className={`px-2 py-1 rounded-md text-[10px] font-semibold border ${
                    meta.lyricPaperTheme === key
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200'
                  }`}
                >
                  {item.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {type === 'autumn-collage' && (
        <div className="flex flex-col gap-2">
          {selectedLayout && selectedLayout.id !== 'strip-1x3' && onSelectRecommendedLayout && (
            <button
              type="button"
              onClick={() => onSelectRecommendedLayout('strip-1x3')}
              className="w-full py-1.5 px-2.5 rounded-lg bg-[#ffe169] border border-zinc-900 text-[11px] font-semibold text-zinc-900 hover:brightness-95 transition-all"
            >
              Pakai Strip Klasik 3 (Persis Referensi Kolase)
            </button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              maxLength={28}
              value={meta.collageQuote}
              onChange={(e) => onUpdateMeta({ collageQuote: e.target.value })}
              placeholder="Teks potongan koran"
              className="px-2.5 py-1.5 text-xs font-serif italic bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
            <input
              type="text"
              maxLength={22}
              value={meta.collageTicket}
              onChange={(e) => onUpdateMeta({ collageTicket: e.target.value })}
              placeholder="Teks tiket vintage"
              className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-zinc-600">Nuansa Tartan</span>
            <div className="flex items-center gap-1">
              {Object.entries(AUTUMN_COLLAGE_THEMES).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onUpdateMeta({ collageMood: key })}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-semibold border ${
                    meta.collageMood === key
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
