import { useState, useEffect } from 'react';
import {
  ArrowRight,
  Camera,
  Download,
  Menu,
  Trash2,
  X,
  Maximize2,
} from 'lucide-react';
import { GRID_LAYOUTS, FRAME_CATEGORIES, FRAME_THEMES } from './data/boothPresets';
import { GridLayoutPreview } from './components/GridLayoutPreview';
import { StudioBooth } from './components/StudioBooth';
import {
  loadGalleryStrips,
  saveGalleryStrip,
  deleteGalleryStrip,
} from './utils/galleryDb';
import HERO_IMG from './assets/images/hero_photobooth_friends_1794963899165.jpg';
import PRINTS_IMG from './assets/images/showcase_strip_prints_1794963900643.jpg';
import BOOTH_IMG from './assets/images/showcase_studio_props_1794963901249.jpg';

const CURATED_INSPIRATIONS = [
  {
    id: 'insp-1',
    title: 'Strip 4 Pose & Polaroid Pastel',
    subtitle: 'Strip 4 Pose · Studio Putih',
    image: PRINTS_IMG,
  },
  {
    id: 'insp-2',
    title: 'Foto Berdua di Bilik',
    subtitle: 'Grid 6 Pose · Baby Blush',
    image: HERO_IMG,
  },
  {
    id: 'insp-3',
    title: 'Hias Strip Pakai Stiker',
    subtitle: 'Kotak 2×2 · Butter Cream',
    image: BOOTH_IMG,
  },
];

export default function App() {
  const [currentPage, setCurrentPage] = useState('beranda');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [selectedLayout, setSelectedLayout] = useState(GRID_LAYOUTS[0]);
  const [selectedFrame, setSelectedFrame] = useState(FRAME_THEMES[0]);
  const [catalogFrameCategory, setCatalogFrameCategory] = useState('Semua');
  const [savedStrips, setSavedStrips] = useState([]);
  const [lightboxItem, setLightboxItem] = useState(null);

  useEffect(() => {
    let active = true;
    loadGalleryStrips().then((items) => {
      if (active) setSavedStrips(items);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSaveToGallery = async (item) => {
    const saved = await saveGalleryStrip(item);
    setSavedStrips((prev) => [saved, ...prev.filter((existing) => existing.id !== saved.id)]);
  };

  const handleDeleteSavedStrip = async (id) => {
    await deleteGalleryStrip(id);
    setSavedStrips((prev) => prev.filter((item) => item.id !== id));
    if (lightboxItem?.id === id) setLightboxItem(null);
  };

  const launchStudioWith = (layout, frame) => {
    if (layout) {
      setSelectedLayout(layout);
    } else if (frame?.recommendedLayoutId) {
      const rec = GRID_LAYOUTS.find((g) => g.id === frame.recommendedLayoutId);
      if (rec) setSelectedLayout(rec);
    }
    if (frame) setSelectedFrame(frame);
    setCurrentPage('booth');
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'booth', label: 'Studio' },
    { id: 'frame', label: 'Grid & Bingkai' },
    { id: 'galeri', label: 'Galeri' },
  ];

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#faf9f6] text-[#18181b] overflow-x-clip">
      {/* ================= TOP NAVIGATION (3-ZONE CONTRACT) ================= */}
      <header className="sticky top-0 z-50 w-full bg-[#faf9f6]/95 backdrop-blur-sm border-b border-zinc-200">
        <div className="max-w-[1380px] mx-auto h-14 sm:h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setCurrentPage('beranda');
              setIsMobileMenuOpen(false);
            }}
            className="font-serif text-lg sm:text-2xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0"
          >
            SnapPop Studio
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            {navItems.map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => setCurrentPage(nav.id)}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                  currentPage === nav.id
                    ? 'text-zinc-900 font-semibold border-zinc-900'
                    : 'text-zinc-500 border-transparent hover:text-zinc-900'
                }`}
              >
                {nav.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary CTA + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => launchStudioWith(null, null)}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="sm:hidden">Studio</span>
              <span className="hidden sm:inline">Buka Studio</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label="Menu navigasi"
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg border border-zinc-200 bg-white text-zinc-900"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-zinc-200 px-4 py-3 flex flex-col gap-1.5 shadow-sm">
            {navItems.map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => {
                  setCurrentPage(nav.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-semibold ${
                  currentPage === nav.id
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {nav.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* ================= MAIN VIEWPORT ================= */}
      <main className="flex-1 w-full">
        {/* PAGE 1: BERANDA */}
        {currentPage === 'beranda' && (
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-16 flex flex-col gap-10 sm:gap-16">
            {/* Split-Screen Editorial Hero */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center gap-4 sm:gap-6">
                <p className="text-xs font-medium text-zinc-500">
                  Bilik foto web · Sendiri atau bareng teman
                </p>

                <h1 className="font-serif text-[2rem] sm:text-5xl lg:text-[3.5rem] font-normal tracking-tight text-zinc-900 leading-[1.08] [text-wrap:balance]">
                  Foto strip ala self-studio,{' '}
                  <em className="italic font-normal text-zinc-700">langsung dari browser.</em>
                </h1>

                <p className="text-sm sm:text-lg text-zinc-600 max-w-xl leading-relaxed">
                  Pilih format grid kesukaanmu, pasang timer, lalu tempel stiker dan catatan
                  kecil di atasnya. Bisa dipakai sendiri atau nyambung kamera bareng teman dari
                  beda HP.
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => launchStudioWith(null, null)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <Camera className="w-4 h-4" />
                    Masuk ke Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage('frame')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-zinc-300 hover:border-zinc-900 text-zinc-900 text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    Lihat Pilihan Grid
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[240px] sm:min-h-[320px] lg:min-h-[440px] rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-100">
                  <img
                    src={HERO_IMG}
                    alt="Dua sahabat berpose ceria di dalam bilik self-photo studio"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </section>

            {/* 3-Step Natural Studio Flow */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-8 border-y border-zinc-200 py-8">
              <div className="flex flex-col gap-1.5">
                <span className="font-serif italic text-base text-zinc-500">01. Pilih formatnya</span>
                <h2 className="text-base font-semibold text-zinc-900">
                  Dari strip 4 pose sampai kolase 8 foto
                </h2>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Mau strip memanjang, kotak 2×2, atau kolase 1 foto besar di atas—semua bisa
                  diganti bahkan setelah kamu selesai jepret.
                </p>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="font-serif italic text-base text-zinc-500">02. Jepret atau upload</span>
                <h2 className="text-base font-semibold text-zinc-900">
                  Foto ulang satu slot tanpa ngulang semua
                </h2>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Kurang sreg di pose kedua? Klik aja slot-nya buat jepret ulang atau ganti pakai
                  foto dari galeri HP kamu.
                </p>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="font-serif italic text-base text-zinc-500">03. Hias sesukanya</span>
                <h2 className="text-base font-semibold text-zinc-900">
                  Tempel stiker, atur bingkai, terus simpan
                </h2>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Geser pita, bintang, kacamata, atau tulis teks sendiri di atas strip, lalu
                  download PNG siap posting atau cetak.
                </p>
              </div>
            </section>

            {/* Quick-Pick Grid Templates */}
            <section className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight text-zinc-900">
                    Format grid yang paling sering dipakai
                  </h2>
                  <p className="text-sm text-zinc-500">
                    Klik salah satu untuk langsung buka kamera dengan ukuran grid tersebut.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentPage('frame')}
                  className="text-sm font-semibold text-zinc-900 hover:underline inline-flex items-center gap-1"
                >
                  Lihat semua grid &amp; bingkai <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {GRID_LAYOUTS.slice(0, 4).map((layout) => (
                  <button
                    key={layout.id}
                    type="button"
                    onClick={() => launchStudioWith(layout, null)}
                    className="group text-left bg-white border border-zinc-200 hover:border-zinc-900 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all"
                  >
                    <div className="w-14 h-14 rounded-xl bg-[#faf9f6] border border-zinc-200 flex items-center justify-center">
                      <GridLayoutPreview layoutId={layout.id} active />
                    </div>
                    <div>
                      <div className="text-base font-semibold text-zinc-900 group-hover:underline">
                        {layout.name}
                      </div>
                      <div className="text-xs text-zinc-500 mt-0.5">{layout.subtitle}</div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Editorial Showcase Split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-100 min-h-[320px]">
                <img
                  src={PRINTS_IMG}
                  alt="Koleksi cetak photobooth 4-cut dan bingkai polaroid pastel di atas meja"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-6 sm:p-10 flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-3">
                  <span className="text-xs font-medium text-zinc-500">
                    Bisa diedit setelah foto selesai
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight text-zinc-900 [text-wrap:balance]">
                    Salah pilih warna bingkai? Tinggal ganti tanpa harus foto ulang.
                  </h2>
                  <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                    Semua hasil jepretan tetap aman di kanvas selama kamu coba-coba warna frame,
                    ganti tone filter, atau geser posisi stiker sampai pas.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-4 border-t border-zinc-100">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100">
                    <img
                      src={BOOTH_IMG}
                      alt="Monitor photobooth dengan hasil strip foto dan lembaran stiker"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-3">
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      Mau jepret beruntun otomatis pakai timer, atau satu per satu biar sempat
                      ganti gaya—duanya tersedia.
                    </p>
                    <button
                      type="button"
                      onClick={() => launchStudioWith(GRID_LAYOUTS[0], FRAME_THEMES[2])}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#ffe169] border border-zinc-900 text-zinc-900 text-xs font-semibold hover:brightness-95 transition-all whitespace-nowrap"
                    >
                      Coba Strip 4 Pose + Stiker
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* PAGE 2: STUDIO PHOTOBOOTH */}
        {currentPage === 'booth' && (
          <StudioBooth
            selectedLayout={selectedLayout}
            onSelectLayout={setSelectedLayout}
            selectedFrame={selectedFrame}
            onSelectFrame={setSelectedFrame}
            onSaveToGallery={handleSaveToGallery}
          />
        )}

        {/* PAGE 3: FRAME & GRID CATALOG */}
        {currentPage === 'frame' && (
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 flex flex-col gap-12">
            <div className="flex flex-col gap-2 max-w-2xl">
              <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-zinc-900">
                Pilihan Grid &amp; Bingkai
              </h1>
              <p className="text-sm sm:text-base text-zinc-600">
                Tap format grid atau warna bingkai yang kamu suka buat langsung buka Studio.
              </p>
            </div>

            <section className="flex flex-col gap-5">
              <h2 className="text-lg font-semibold text-zinc-900">Format Grid</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {GRID_LAYOUTS.map((layout) => (
                  <button
                    key={layout.id}
                    type="button"
                    onClick={() => launchStudioWith(layout, null)}
                    className="bg-white border border-zinc-200 hover:border-zinc-900 rounded-2xl p-5 flex items-center gap-4 text-left transition-all"
                  >
                    <div className="w-14 h-14 rounded-xl bg-[#faf9f6] border border-zinc-200 flex items-center justify-center shrink-0">
                      <GridLayoutPreview layoutId={layout.id} active />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-zinc-900">{layout.name}</span>
                      <span className="text-xs text-zinc-500">{layout.subtitle}</span>
                      <span className="text-[11px] font-medium text-zinc-600 mt-1">
                        {layout.supportsDual ? 'Bisa sendiri atau berdua' : 'Khusus mode sendiri'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-zinc-900">Tema Bingkai &amp; Pola</h2>
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {FRAME_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCatalogFrameCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                        catalogFrameCategory === cat
                          ? 'bg-zinc-900 text-white'
                          : 'bg-white border border-zinc-200 text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {FRAME_THEMES.filter(
                  (f) => catalogFrameCategory === 'Semua' || f.category === catalogFrameCategory
                ).map((frame) => (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => launchStudioWith(null, frame)}
                    className="bg-white border border-zinc-200 hover:border-zinc-900 rounded-2xl p-4 flex flex-col items-center gap-3 text-center transition-all"
                  >
                    <div
                      className={`relative overflow-hidden w-full aspect-[3/4] rounded-xl border border-zinc-300 flex flex-col justify-between p-3 ${frame.patternClass}`}
                      style={frame.patternClass ? undefined : { background: frame.swatch }}
                    >
                      {frame.decorType === 'spidey' && (
                        <svg className="pointer-events-none absolute top-0 left-0 w-14 h-14 opacity-45" viewBox="0 0 80 80" fill="none">
                          <path d="M0 0L80 28M0 0L58 58M0 0L28 80" stroke="#ffffff" strokeWidth="1.6" />
                          <path d="M26 0C22 14 14 22 0 26M52 0C44 26 26 44 0 52" stroke="#ffffff" strokeWidth="1.4" />
                        </svg>
                      )}
                      {frame.decorType === 'story-of-love' && (
                        <span className="pointer-events-none absolute bottom-2 right-2 text-[9px] font-serif italic text-rose-200">
                          ♡ vintage
                        </span>
                      )}
                      {frame.decorType === 'autumn-scrapbook' && (
                        <span className="pointer-events-none absolute bottom-1.5 inset-x-2 bg-[#f5ebe0] text-[#2b1a10] px-1 py-0.5 rounded-2xs text-[7px] font-serif italic font-semibold truncate">
                          She&apos;s from heaven
                        </span>
                      )}
                      {frame.decorType === 'tweed-postcard' && (
                        <span className="pointer-events-none absolute bottom-1.5 right-1.5 bg-[#d6c7b2] text-[#2b1a10] px-1 rounded-2xs text-[7px] font-mono font-bold">
                          POSTCARD
                        </span>
                      )}
                      {frame.decorType === 'receipt' && (
                        <span className="pointer-events-none absolute bottom-1.5 right-2 text-[8px] font-mono text-zinc-700">
                          PAID · #04
                        </span>
                      )}
                      {frame.decorType === 'concert-vip' && (
                        <span className="pointer-events-none absolute top-1.5 right-1.5 bg-[#fde047] text-zinc-950 px-1 rounded text-[7px] font-mono font-bold">
                          VIP
                        </span>
                      )}
                      {frame.decorType === 'digicam' && (
                        <span className="pointer-events-none absolute top-1.5 right-2 text-[8px] font-mono text-rose-500 font-bold">
                          ● REC
                        </span>
                      )}
                      {frame.decorType === 'cinema' && (
                        <span className="pointer-events-none absolute bottom-1.5 right-2 text-[8px] font-mono text-[#991b1b] font-bold">
                          ADMIT 1
                        </span>
                      )}
                      {frame.interactiveType === 'music-player' && (
                        <span className="pointer-events-none absolute bottom-1.5 inset-x-2 flex items-center justify-between text-[8px] font-mono text-emerald-300 font-bold">
                          <span>▶ 1:24</span>
                          <span>♡</span>
                        </span>
                      )}
                      {frame.interactiveType === 'boarding-pass' && (
                        <span className="pointer-events-none absolute bottom-1.5 inset-x-2 flex items-center justify-between text-[8px] font-mono text-zinc-900 font-bold">
                          <span>CGK → TYO</span>
                          <span className="text-rose-700">14A</span>
                        </span>
                      )}
                      {frame.interactiveType === 'chat-bubble' && (
                        <span className="pointer-events-none absolute bottom-1.5 right-1.5 bg-[#2563eb] text-white px-1.5 py-0.5 rounded-full text-[7px] font-sans font-semibold">
                          lucu bgt! ♡
                        </span>
                      )}
                      {frame.interactiveType === 'retro-os' && (
                        <span className="pointer-events-none absolute top-1.5 right-1.5 bg-[#d4d0c8] text-zinc-900 border border-zinc-800 px-1 text-[7px] font-mono font-bold">
                          _ □ ×
                        </span>
                      )}
                      {frame.interactiveType === 'magazine' && (
                        <span className="pointer-events-none absolute bottom-1.5 inset-x-2 text-center font-serif font-bold text-[10px] tracking-[0.2em] text-white drop-shadow-xs">
                          MUSE
                        </span>
                      )}
                      {frame.interactiveType === 'polaroid' && (
                        <span className="pointer-events-none absolute bottom-1.5 inset-x-2 text-center font-serif italic text-[9px] text-zinc-800">
                          core memory
                        </span>
                      )}
                      {frame.interactiveType === 'id-card' && (
                        <span className="pointer-events-none absolute bottom-1.5 right-1.5 bg-white/85 text-zinc-900 border border-zinc-800 px-1 rounded-2xs text-[7px] font-mono font-bold">
                          ID · VIP ✓
                        </span>
                      )}
                      {frame.interactiveType === 'best-couple-news' && (
                        <>
                          <span className="pointer-events-none absolute top-7 inset-x-2 text-center font-script text-[13px] leading-none text-zinc-950">
                            Best Couple
                          </span>
                          <span className="pointer-events-none absolute bottom-1.5 left-1.5 bg-[#dc2626] text-white px-1.5 py-0.5 rounded-2xs text-[7px] font-mono font-bold -rotate-6">
                            🎀 SPECIAL
                          </span>
                        </>
                      )}
                      {frame.interactiveType === 'daylight-news' && (
                        <span className="pointer-events-none absolute bottom-1.5 inset-x-2 text-center font-serif font-bold text-[10px] tracking-[0.16em] text-zinc-900 border-t border-zinc-900 pt-0.5">
                          DAYLIGHT
                        </span>
                      )}
                      {frame.interactiveType === 'autumn-collage' && (
                        <span className="pointer-events-none absolute bottom-1.5 inset-x-2 bg-[#fbf8f1] text-[#231912] px-1 py-0.5 rounded-2xs text-[7.5px] font-serif italic font-semibold truncate text-center shadow-xs">
                          She&apos;s from heaven ☆
                        </span>
                      )}
                      {frame.id === 'special-mocha-film' && (
                        <span className="pointer-events-none absolute bottom-1.5 right-2 text-[7.5px] font-mono text-[#e6ccb2] font-bold">
                          35MM · MOCHA
                        </span>
                      )}
                      <span
                        className={`relative z-10 text-[9px] font-mono uppercase tracking-widest ${
                          frame.isDark ? 'text-white/85' : 'text-zinc-800/80'
                        }`}
                      >
                        {frame.category}
                      </span>
                      <div className="relative z-10 flex-1 my-2 grid grid-rows-3 gap-1">
                        <div className="bg-white/65 rounded-xs border border-black/10" />
                        <div className="bg-white/65 rounded-xs border border-black/10" />
                        <div className="bg-white/65 rounded-xs border border-black/10" />
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-zinc-900">{frame.name}</div>
                      <div className="text-[11px] text-zinc-500">
                        {frame.category === 'Spesial'
                          ? 'Edisi Spesial'
                          : frame.interactiveType
                            ? 'Interaktif · Bisa diedit'
                            : frame.category}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* PAGE 4: GALERI */}
        {currentPage === 'galeri' && (
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 flex flex-col gap-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-zinc-900">
                  Hasil Foto Kamu
                </h1>
                <p className="text-sm text-zinc-600">
                  Strip yang kamu simpan dari Studio bakal tersimpan di browser ini.
                </p>
              </div>
              <button
                type="button"
                onClick={() => launchStudioWith(null, null)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800"
              >
                <Camera className="w-4 h-4" />
                Foto Lagi
              </button>
            </div>

            {savedStrips.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {savedStrips.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-zinc-200 rounded-2xl p-4 flex flex-col gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxItem({ ...item, image: item.dataUrl })}
                      className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-[#faf9f6] border border-zinc-200 group"
                    >
                      <img
                        src={item.dataUrl}
                        alt={item.title}
                        className="w-full h-full object-contain p-2"
                      />
                      <span className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-white/90 text-zinc-900 opacity-0 group-hover:opacity-100 transition-opacity border border-zinc-200">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </button>

                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-zinc-900 truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-zinc-500">
                          {item.layoutName} · {item.createdAt}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <a
                          href={item.dataUrl}
                          download={`snappop-${item.id}.png`}
                          title="Download PNG"
                          className="p-2 rounded-lg border border-zinc-200 text-zinc-800 hover:bg-zinc-100"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDeleteSavedStrip(item.id)}
                          title="Hapus dari galeri"
                          className="p-2 rounded-lg border border-zinc-200 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-zinc-200 rounded-2xl p-8 text-center flex flex-col items-center gap-3">
                <Camera className="w-8 h-8 text-zinc-400" />
                <div className="text-sm font-semibold text-zinc-900">
                  Belum ada strip yang disimpan
                </div>
                <p className="text-xs text-zinc-500 max-w-md">
                  Setelah beres foto dan tempel stiker di Studio, klik Simpan ke Galeri supaya
                  muncul di sini.
                </p>
                <button
                  type="button"
                  onClick={() => launchStudioWith(null, null)}
                  className="mt-1 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800"
                >
                  Masuk ke Studio
                </button>
              </div>
            )}

            {/* Studio Inspiration Showcase */}
            <section className="flex flex-col gap-5 pt-4 border-t border-zinc-200">
              <h2 className="font-serif text-2xl font-normal text-zinc-900">Referensi Gaya</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {CURATED_INSPIRATIONS.map((insp) => (
                  <button
                    key={insp.id}
                    type="button"
                    onClick={() =>
                      setLightboxItem({
                        title: insp.title,
                        subtitle: insp.subtitle,
                        image: insp.image,
                      })
                    }
                    className="group text-left bg-white border border-zinc-200 hover:border-zinc-900 rounded-2xl overflow-hidden transition-all"
                  >
                    <div className="aspect-[4/3] w-full bg-zinc-100 overflow-hidden">
                      <img
                        src={insp.image}
                        alt={insp.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4 flex flex-col gap-0.5">
                      <span className="text-sm font-semibold text-zinc-900">{insp.title}</span>
                      <span className="text-xs text-zinc-500">{insp.subtitle}</span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* ================= LIGHTBOX MODAL ================= */}
      {lightboxItem && (
        <div
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-white rounded-2xl overflow-hidden border border-zinc-200 p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-zinc-900">{lightboxItem.title}</div>
                {(lightboxItem.subtitle || lightboxItem.layoutName) && (
                  <div className="text-xs text-zinc-500">
                    {lightboxItem.subtitle ||
                      `${lightboxItem.layoutName} · ${lightboxItem.frameName}`}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="p-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-auto rounded-xl bg-[#faf9f6] flex items-center justify-center p-2">
              <img
                src={lightboxItem.image}
                alt={lightboxItem.title}
                className="max-h-[70vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* ================= QUIET FOOTER ================= */}
      <footer className="w-full border-t border-zinc-200 bg-white mt-12">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-serif text-base font-semibold text-zinc-900">SnapPop Studio</span>
            <span className="text-xs text-zinc-500">
              Bilik foto digital buat simpan momen bareng teman.
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs font-medium text-zinc-600">
            {navItems.map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => {
                  setCurrentPage(nav.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-zinc-900"
              >
                {nav.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-zinc-400">© 2026 SnapPop Studio</span>
        </div>
      </footer>
    </div>
  );
}