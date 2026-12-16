export const BOARDING_STAMPS = [
  { label: 'ON BOARD', color: '#be123c' },
  { label: 'FIRST CLASS', color: '#1d4ed8' },
  { label: 'VACATION', color: '#047857' },
  { label: 'APPROVED', color: '#9a3412' },
];

export const CHAT_REACTIONS = ['♡', '😂', '🔥', '🥹', '!!'];

export const POLAROID_MOODS = ['CORE MEMORY', 'BEST DAY', 'GOLDEN HOUR', 'ARCHIVE · 26'];

export const MUSIC_THEMES = {
  midnight: {
    label: 'Midnight',
    swatch: '#121216',
    container: 'bg-[#121216] border-zinc-800 text-white',
    subText: 'text-zinc-400',
    accent: '#22c55e',
    barTrack: 'bg-white/20',
    barFill: 'bg-white',
    waveColor: '#ffffff',
    playBtn: 'bg-white text-zinc-950',
  },
  matcha: {
    label: 'Matcha',
    swatch: '#1c2b21',
    container: 'bg-[#1c2b21] border-[#314a39] text-[#ecfdf5]',
    subText: 'text-[#a7f3d0]/80',
    accent: '#86efac',
    barTrack: 'bg-emerald-200/20',
    barFill: 'bg-[#bbf7d0]',
    waveColor: '#d1fae5',
    playBtn: 'bg-[#bbf7d0] text-[#142319]',
  },
  rose: {
    label: 'Rose',
    swatch: '#4c1125',
    container: 'bg-[#4c1125] border-[#7e1f3e] text-[#fff1f2]',
    subText: 'text-[#fda4af]',
    accent: '#fb7185',
    barTrack: 'bg-rose-200/25',
    barFill: 'bg-[#ffe4e6]',
    waveColor: '#ffe4e6',
    playBtn: 'bg-[#ffe4e6] text-[#4c1125]',
  },
  light: {
    label: 'Frosted',
    swatch: '#f4f4f5',
    container: 'bg-[#f4f4f5] border-zinc-300 text-zinc-900',
    subText: 'text-zinc-500',
    accent: '#e11d48',
    barTrack: 'bg-zinc-300',
    barFill: 'bg-zinc-900',
    waveColor: '#18181b',
    playBtn: 'bg-zinc-900 text-white',
  },
};

export const CHAT_STYLES = {
  imsg: {
    label: 'iMsg Blue',
    swatch: '#2563eb',
    container: 'bg-[#f4f6fa] border-zinc-300 text-zinc-900',
    headerBorder: 'border-zinc-200',
    incomingBg: 'bg-[#e5e7eb] text-zinc-900',
    outgoingBg: 'bg-[#2563eb] text-white',
    subText: 'text-zinc-500',
  },
  lavender: {
    label: 'DM Rose',
    swatch: '#ec4899',
    container: 'bg-[#fdf2f8] border-[#f9a8d4] text-[#4a044e]',
    headerBorder: 'border-[#fbcfe8]',
    incomingBg: 'bg-white text-zinc-900 border border-[#fbcfe8]',
    outgoingBg: 'bg-[#db2777] text-white',
    subText: 'text-[#9d174d]/80',
  },
  dark: {
    label: 'Night DM',
    swatch: '#18181b',
    container: 'bg-[#121215] border-zinc-800 text-zinc-100',
    headerBorder: 'border-zinc-800',
    incomingBg: 'bg-zinc-800 text-zinc-100',
    outgoingBg: 'bg-[#3b82f6] text-white',
    subText: 'text-zinc-400',
  },
};

export const OS_THEMES = {
  classic: {
    label: 'Win 98',
    swatch: '#0a246a',
    titleBar: 'bg-gradient-to-r from-[#0a246a] to-[#3a6ea5] text-white',
    container: 'bg-[#d4d0c8] border-zinc-800 text-zinc-900 frame-pattern-retro-bevel',
  },
  pink: {
    label: 'Y2K Pink',
    swatch: '#db2777',
    titleBar: 'bg-gradient-to-r from-[#be185d] to-[#f472b6] text-white',
    container: 'bg-[#fce7f3] border-[#9d174d] text-[#500724] frame-pattern-retro-bevel',
  },
  mint: {
    label: 'Mint OS',
    swatch: '#0f766e',
    titleBar: 'bg-gradient-to-r from-[#0f766e] to-[#2dd4bf] text-white',
    container: 'bg-[#e2ece9] border-[#115e59] text-[#134e4a] frame-pattern-retro-bevel',
  },
};

export const MAG_THEMES = {
  ivory: {
    label: 'Ivory',
    swatch: '#faf7f2',
    container: 'bg-[#faf7f2] border-zinc-900 text-zinc-900',
    accentText: 'text-[#9f1239]',
    subText: 'text-zinc-600',
    rule: 'border-zinc-900',
  },
  crimson: {
    label: 'Crimson',
    swatch: '#881337',
    container: 'bg-[#7f1028] border-[#450a18] text-[#fff1f2]',
    accentText: 'text-[#fde047]',
    subText: 'text-[#fecdd3]',
    rule: 'border-[#fecdd3]/50',
  },
  noir: {
    label: 'Noir',
    swatch: '#111114',
    container: 'bg-[#111114] border-zinc-700 text-[#fafaf9]',
    accentText: 'text-[#ffe169]',
    subText: 'text-zinc-400',
    rule: 'border-zinc-600',
  },
};

export const HOLO_THEMES = {
  silver: {
    label: 'Silver Holo',
    swatch: 'linear-gradient(135deg, #e0f2fe, #fae8ff, #fef3c7)',
    pattern: 'frame-pattern-holo-silver',
    accent: '#18181b',
  },
  peach: {
    label: 'Peach Pearl',
    swatch: 'linear-gradient(135deg, #ffe4e6, #ffedd5, #fef9c3)',
    pattern: 'frame-pattern-holo-peach',
    accent: '#9f1239',
  },
  sky: {
    label: 'Sky Chrome',
    swatch: 'linear-gradient(135deg, #dbeafe, #cffafe, #e0e7ff)',
    pattern: 'frame-pattern-holo-sky',
    accent: '#1d4ed8',
  },
};

export const COUPLE_BOW_THEMES = {
  'red-gingham': {
    label: 'Merah Gingham',
    base: '#fef2f2',
    stripe: '#dc2626',
    dark: '#991b1b',
    stroke: '#7f1d1d',
    isGingham: true,
  },
  'pink-gingham': {
    label: 'Pink Gingham',
    base: '#fff1f2',
    stripe: '#f472b6',
    dark: '#db2777',
    stroke: '#9d174d',
    isGingham: true,
  },
  'navy-gingham': {
    label: 'Navy Classic',
    base: '#eff6ff',
    stripe: '#2563eb',
    dark: '#1e3a8a',
    stroke: '#172554',
    isGingham: true,
  },
  'noir-satin': {
    label: 'Hitam Satin',
    base: '#27272a',
    stripe: '#18181b',
    dark: '#09090b',
    stroke: '#09090b',
    isGingham: false,
  },
};

export const LYRIC_PAPER_THEMES = {
  cream: {
    label: 'Koran Krem',
    container: 'border-zinc-900 text-[#18181b]',
    pattern: 'frame-pattern-newsprint',
    subText: 'text-zinc-600',
    rule: 'border-zinc-900',
  },
  white: {
    label: 'Putih Bersih',
    container: 'bg-[#fbfbf9] border-zinc-900 text-[#18181b]',
    pattern: '',
    subText: 'text-zinc-500',
    rule: 'border-zinc-900',
  },
  sepia: {
    label: 'Vintage Sepia',
    container: 'border-[#3f2e21] text-[#291d14]',
    pattern: 'frame-pattern-newsprint-sepia',
    subText: 'text-[#6c5340]',
    rule: 'border-[#3f2e21]',
  },
};

export const AUTUMN_COLLAGE_THEMES = {
  autumn: {
    label: 'Autumn',
    bottomBg: '#3b2515',
    border: 'border-[#26160c]',
    tartanBase: '#6c5a44',
    tartanStripeA: 'rgba(42, 26, 16, 0.44)',
    tartanStripeB: 'rgba(153, 59, 43, 0.34)',
    tartanCream: 'rgba(236, 224, 202, 0.28)',
    starColor: '#f5e8c8',
  },
  matcha: {
    label: 'Matcha',
    bottomBg: '#233126',
    border: 'border-[#162018]',
    tartanBase: '#5b6c55',
    tartanStripeA: 'rgba(24, 38, 28, 0.44)',
    tartanStripeB: 'rgba(180, 146, 94, 0.32)',
    tartanCream: 'rgba(240, 236, 220, 0.28)',
    starColor: '#e9f0d8',
  },
  berry: {
    label: 'Berry',
    bottomBg: '#3d1924',
    border: 'border-[#260e16]',
    tartanBase: '#6e454d',
    tartanStripeA: 'rgba(45, 16, 26, 0.46)',
    tartanStripeB: 'rgba(185, 56, 84, 0.36)',
    tartanCream: 'rgba(248, 232, 236, 0.28)',
    starColor: '#fce7f3',
  },
};

export function getInteractiveContainerClasses(frame, meta) {
  if (!frame?.interactiveType) {
    return {
      containerClass: frame.containerClass,
      patternClass: frame.patternClass,
      isDark: frame.isDark,
    };
  }

  if (frame.interactiveType === 'autumn-collage') {
    const t = AUTUMN_COLLAGE_THEMES[meta.collageMood] || AUTUMN_COLLAGE_THEMES.autumn;
    return {
      containerClass: `${t.border} text-[#f5ebe0]`,
      patternClass: '',
      isDark: true,
    };
  }

  if (frame.interactiveType === 'best-couple-news') {
    return {
      containerClass: 'border-zinc-900 text-[#18181b]',
      patternClass: 'frame-pattern-newsprint',
      isDark: false,
    };
  }

  if (frame.interactiveType === 'daylight-news') {
    const t = LYRIC_PAPER_THEMES[meta.lyricPaperTheme] || LYRIC_PAPER_THEMES.cream;
    return {
      containerClass: t.container,
      patternClass: t.pattern,
      isDark: false,
    };
  }

  if (frame.interactiveType === 'music-player') {
    const t = MUSIC_THEMES[meta.musicTheme] || MUSIC_THEMES.midnight;
    return {
      containerClass: t.container,
      patternClass: '',
      isDark: meta.musicTheme !== 'light',
    };
  }

  if (frame.interactiveType === 'chat-bubble') {
    const t = CHAT_STYLES[meta.chatStyle] || CHAT_STYLES.imsg;
    return {
      containerClass: t.container,
      patternClass: '',
      isDark: meta.chatStyle === 'dark',
    };
  }

  if (frame.interactiveType === 'retro-os') {
    const t = OS_THEMES[meta.osTheme] || OS_THEMES.classic;
    return {
      containerClass: t.container,
      patternClass: '',
      isDark: false,
    };
  }

  if (frame.interactiveType === 'magazine') {
    const t = MAG_THEMES[meta.magTheme] || MAG_THEMES.ivory;
    return {
      containerClass: t.container,
      patternClass: '',
      isDark: meta.magTheme !== 'ivory',
    };
  }

  if (frame.interactiveType === 'id-card') {
    const t = HOLO_THEMES[meta.idHoloTheme] || HOLO_THEMES.silver;
    return {
      containerClass: 'border-zinc-800 text-zinc-900',
      patternClass: t.pattern,
      isDark: false,
    };
  }

  return {
    containerClass: frame.containerClass,
    patternClass: frame.patternClass,
    isDark: frame.isDark,
  };
}
