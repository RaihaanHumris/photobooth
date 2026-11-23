import { useState, useRef, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import { toPng } from 'html-to-image';
import confetti from 'canvas-confetti';
import Peer from 'peerjs';
import {
  Camera,
  Copy,
  Check,
  Download,
  FlipHorizontal2,
  ImagePlus,
  Layers,
  RefreshCw,
  RotateCw,
  Save,
  Sparkles,
  Trash2,
  Type,
  Users,
  User,
  Volume2,
  VolumeX,
  ArrowLeftRight,
  CopyPlus,
} from 'lucide-react';
import {
  GRID_LAYOUTS,
  FRAME_CATEGORIES,
  FRAME_THEMES,
  FILTER_CATEGORIES,
  FILTERS,
  STICKER_CATEGORIES,
  STICKER_PACKS,
} from '../data/boothPresets';
import { GridLayoutPreview } from './GridLayoutPreview';
import { StickerArt } from './StickerArt';
import { PhotoStripCanvas } from './PhotoStripCanvas';
import { FilterOverlay } from './FilterOverlay';
import { playCountdownBeep, playShutterSound } from '../utils/sound';

const generatePeerId = (customUsername) =>
  `snappop-${customUsername.toLowerCase().replace(/\s+/g, '-')}-${Math.floor(1000 + Math.random() * 9000)}`;

let stickerSeq = 1;
const nextStickerId = () => `stk-${Date.now()}-${stickerSeq++}`;

export function StudioBooth({
  selectedLayout,
  onSelectLayout,
  selectedFrame,
  onSelectFrame,
  onSaveToGallery,
}) {
  // References
  const webcamRef = useRef(null);
  const friendVideoRef = useRef(null);
  const stripRef = useRef(null);
  const timerRef = useRef(null);
  const nextShotTimeoutRef = useRef(null);

  // Studio Mode
  const [studioMode, setStudioMode] = useState('solo'); // 'solo' | 'dual'
  const [captureMode, setCaptureMode] = useState('auto'); // 'auto' | 'manual'
  const [inspectorTab, setInspectorTab] = useState('frame'); // 'frame' | 'sticker' | 'text'

  // Camera & Media States
  const [cameraError, setCameraError] = useState(false);
  const [isCameraMirrored, setIsCameraMirrored] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [timerDelay, setTimerDelay] = useState(3);
  const [countdown, setCountdown] = useState(null);
  const [showFlash, setShowFlash] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [targetSlotIndex, setTargetSlotIndex] = useState(null);

  // Photos
  const [myPhotos, setMyPhotos] = useState([]);
  const [friendPhotos, setFriendPhotos] = useState([]);

  // Strip Customization
  const [selectedFilter, setSelectedFilter] = useState(FILTERS[0]);
  const [filterCategory, setFilterCategory] = useState('Semua');
  const [frameCategory, setFrameCategory] = useState('Semua');
  const [stripTitle, setStripTitle] = useState('');
  const [stripSubtitle, setStripSubtitle] = useState('');
  const [showDateStamp, setShowDateStamp] = useState(true);
  const [photoRadius, setPhotoRadius] = useState('rounded'); // 'rounded' | 'sharp'
  const [photoGap, setPhotoGap] = useState('normal'); // 'normal' | 'tight'
  const [swapLayout, setSwapLayout] = useState(false);

  // Stickers
  const [stickers, setStickers] = useState([]);
  const [selectedStickerId, setSelectedStickerId] = useState(null);
  const [stickerCategory, setStickerCategory] = useState('Semua');
  const [customTextValue, setCustomTextValue] = useState('');
  const [customTextColor, setCustomTextColor] = useState('#ffe169');
  const [customTextFont, setCustomTextFont] = useState('sans');

  // Export & Save Feedback
  const [isExporting, setIsExporting] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  // Multi-Device PeerJS States
  const [username, setUsername] = useState('');
  const [targetRoomCode, setTargetRoomCode] = useState('');
  const [myPeerId, setMyPeerId] = useState('');
  const [connectedFriend, setConnectedFriend] = useState(null);
  const [peerInstance, setPeerInstance] = useState(null);
  const [dataConn, setDataConn] = useState(null);
  const [peerStatus, setPeerStatus] = useState('');

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (nextShotTimeoutRef.current) clearTimeout(nextShotTimeoutRef.current);
    };
  }, []);

  // Attach WebRTC remote stream
  useEffect(() => {
    if (connectedFriend && friendVideoRef.current) {
      friendVideoRef.current.srcObject = connectedFriend.stream;
    }
  }, [connectedFriend]);

  // Trigger camera flash + sound
  const triggerShutterEffects = useCallback(() => {
    setShowFlash(true);
    if (soundEnabled) playShutterSound();
    setTimeout(() => setShowFlash(false), 420);
  }, [soundEnabled]);

  // Capture 1 frame into either targetSlotIndex or next empty slot
  const executeCapture = useCallback(
    (explicitSlot = null) => {
      if (!webcamRef.current) return null;
      const imgSrc = webcamRef.current.getScreenshot();
      if (!imgSrc) return null;

      triggerShutterEffects();

      setMyPhotos((prev) => {
        const maxMine = studioMode === 'dual' && selectedLayout.supportsDual
          ? Math.ceil(selectedLayout.slots / 2)
          : selectedLayout.slots;
        const next = [...prev];

        if (explicitSlot !== null && explicitSlot < maxMine) {
          next[explicitSlot] = imgSrc;
          return next;
        }

        const firstEmpty = next.findIndex((item) => !item);
        if (firstEmpty !== -1 && firstEmpty < maxMine) {
          next[firstEmpty] = imgSrc;
        } else if (next.length < maxMine) {
          next.push(imgSrc);
        }
        return next;
      });

      if (dataConn) {
        dataConn.send({ type: 'PHOTO_SHOT', image: imgSrc });
      }
      return imgSrc;
    },
    [dataConn, selectedLayout, studioMode, triggerShutterEffects]
  );

  // Single shot countdown
  const runSingleShotSequence = useCallback(
    (delay, explicitSlot = null) => {
      if (timerRef.current) clearInterval(timerRef.current);
      setIsCapturing(true);

      let count = delay;
      setCountdown(count);
      if (soundEnabled) playCountdownBeep(count === 1);

      timerRef.current = setInterval(() => {
        count -= 1;
        if (count > 0) {
          setCountdown(count);
          if (soundEnabled) playCountdownBeep(count === 1);
        } else {
          clearInterval(timerRef.current);
          timerRef.current = null;
          setCountdown(null);
          executeCapture(explicitSlot);
          setIsCapturing(false);
          setTargetSlotIndex(null);
        }
      }, 1000);
    },
    [executeCapture, soundEnabled]
  );

  // Auto burst countdown across remaining slots
  const runBurstSequence = useCallback(
    (delay, totalShotsNeeded) => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (nextShotTimeoutRef.current) clearTimeout(nextShotTimeoutRef.current);

      setIsCapturing(true);
      let shotsTaken = 0;

      const startNextShot = () => {
        let count = delay;
        setCountdown(count);
        if (soundEnabled) playCountdownBeep(count === 1);

        timerRef.current = setInterval(() => {
          count -= 1;
          if (count > 0) {
            setCountdown(count);
            if (soundEnabled) playCountdownBeep(count === 1);
          } else {
            clearInterval(timerRef.current);
            timerRef.current = null;
            setCountdown(null);
            executeCapture(null);
            shotsTaken += 1;

            if (shotsTaken < totalShotsNeeded) {
              nextShotTimeoutRef.current = setTimeout(startNextShot, 750);
            } else {
              setIsCapturing(false);
            }
          }
        }, 1000);
      };

      startNextShot();
    },
    [executeCapture, soundEnabled]
  );

  const maxSlotsForMe =
    studioMode === 'dual' && selectedLayout.supportsDual
      ? Math.ceil(selectedLayout.slots / 2)
      : selectedLayout.slots;

  const filledCountForMe = myPhotos.filter(Boolean).length;

  // Listen to PeerJS data events
  const listenDataEvents = useCallback(
    (conn) => {
      conn.on('data', (data) => {
        if (data.type === 'TRIGGER_SINGLE_SHOT') {
          runSingleShotSequence(data.timer, null);
        } else if (data.type === 'START_BURST') {
          runBurstSequence(data.timer, data.shots);
        } else if (data.type === 'PHOTO_SHOT') {
          setFriendPhotos((prev) => [...prev, data.image]);
        } else if (data.type === 'RESET_PHOTOS') {
          setMyPhotos([]);
          setFriendPhotos([]);
        }
      });
    },
    [runBurstSequence, runSingleShotSequence]
  );

  // Initialize PeerJS
  const initPeer = () => {
    if (!username.trim()) {
      setPeerStatus('Isi nama kamu dulu ya.');
      return;
    }

    const generatedId = generatePeerId(username);
    const peer = new Peer(generatedId);
    setPeerStatus('Lagi nyambungin room...');

    peer.on('open', (id) => {
      setMyPeerId(id);
      setPeerInstance(peer);
      setPeerStatus('Room siap. Kirim ID Room ke teman kamu.');
    });

    peer.on('error', () => {
      setPeerStatus('Gagal nyambung ke server. Kamu tetap bisa pakai mode Solo.');
    });

    peer.on('connection', (conn) => {
      setDataConn(conn);
      listenDataEvents(conn);
      setPeerStatus('Teman sudah masuk room!');
    });

    peer.on('call', (call) => {
      if (webcamRef.current?.stream) {
        call.answer(webcamRef.current.stream);
        call.on('stream', (remoteStream) => {
          setConnectedFriend({ name: call.peer.split('-')[1] || 'Teman', stream: remoteStream });
        });
      }
    });
  };

  // Join friend's PeerJS room
  const connectToFriend = (e) => {
    e.preventDefault();
    if (!peerInstance) {
      setPeerStatus('Buat room kamu dulu sebelum gabung.');
      return;
    }
    if (!targetRoomCode.trim()) {
      setPeerStatus('Tempel ID Room teman kamu di sini.');
      return;
    }

    const conn = peerInstance.connect(targetRoomCode.trim());
    setDataConn(conn);
    listenDataEvents(conn);

    if (webcamRef.current?.stream) {
      const call = peerInstance.call(targetRoomCode.trim(), webcamRef.current.stream);
      call.on('stream', (remoteStream) => {
        setConnectedFriend({
          name: targetRoomCode.trim().split('-')[1] || 'Teman',
          stream: remoteStream,
        });
        setPeerStatus('Kamera berdua terhubung!');
      });
    }
  };

  const handleMainShutter = () => {
    if (isCapturing || cameraError) return;

    if (targetSlotIndex !== null) {
      runSingleShotSequence(timerDelay, targetSlotIndex);
      return;
    }

    const remaining = maxSlotsForMe - filledCountForMe;
    if (remaining <= 0) return;

    if (captureMode === 'auto') {
      if (dataConn) {
        dataConn.send({ type: 'START_BURST', timer: timerDelay, shots: remaining });
      }
      runBurstSequence(timerDelay, remaining);
    } else {
      if (dataConn) {
        dataConn.send({ type: 'TRIGGER_SINGLE_SHOT', timer: timerDelay });
      }
      runSingleShotSequence(timerDelay, null);
    }
  };

  const handleResetSession = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (nextShotTimeoutRef.current) clearTimeout(nextShotTimeoutRef.current);
    setCountdown(null);
    setIsCapturing(false);
    setTargetSlotIndex(null);
    setMyPhotos([]);
    setFriendPhotos([]);
    if (dataConn) {
      dataConn.send({ type: 'RESET_PHOTOS' });
    }
  };

  // Slot operations (Retake / Upload / Clear)
  const resolveSlotTarget = (slotIndex) => {
    if (studioMode === 'dual' && selectedLayout.supportsDual) {
      const col = slotIndex % 2;
      const row = Math.floor(slotIndex / 2);
      const isFriendSlot = swapLayout ? col === 0 : col === 1;
      return { isFriendSlot, targetIdx: row };
    }
    return { isFriendSlot: false, targetIdx: slotIndex };
  };

  const handleRetakeSlot = (slotIndex) => {
    const { isFriendSlot, targetIdx } = resolveSlotTarget(slotIndex);
    if (isFriendSlot || cameraError || isCapturing) return;
    setTargetSlotIndex(targetIdx);
    runSingleShotSequence(timerDelay, targetIdx);
  };

  const handleUploadToSlot = (slotIndex, file) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (!result) return;
      const { isFriendSlot, targetIdx } = resolveSlotTarget(slotIndex);
      if (isFriendSlot) {
        setFriendPhotos((prev) => {
          const next = [...prev];
          next[targetIdx] = result;
          return next;
        });
      } else {
        setMyPhotos((prev) => {
          const next = [...prev];
          next[targetIdx] = result;
          return next;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearSlot = (slotIndex) => {
    const { isFriendSlot, targetIdx } = resolveSlotTarget(slotIndex);
    if (isFriendSlot) {
      setFriendPhotos((prev) => {
        const next = [...prev];
        next[targetIdx] = null;
        return next;
      });
    } else {
      setMyPhotos((prev) => {
        const next = [...prev];
        next[targetIdx] = null;
        return next;
      });
    }
  };

  const handleBulkUpload = (e) => {
    const files = Array.from(e.target.files || []).slice(0, maxSlotsForMe);
    if (files.length === 0) return;

    files.forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result;
        if (!dataUrl) return;
        setMyPhotos((prev) => {
          const next = [...prev];
          const emptyIdx = next.findIndex((item) => !item);
          const insertIdx = emptyIdx !== -1 ? emptyIdx : next.length;
          if (insertIdx < maxSlotsForMe) {
            next[insertIdx] = dataUrl;
          } else if (idx < maxSlotsForMe) {
            next[idx] = dataUrl;
          }
          return next;
        });
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  // Sticker Actions
  const handleAddPresetSticker = (preset) => {
    const id = nextStickerId();
    const offset = (stickers.length % 5) * 6;
    const newSticker = {
      id,
      type: 'preset',
      presetId: preset.id,
      x: 28 + offset,
      y: 26 + offset,
      size: preset.defaultSize,
      rotation: 0,
      flipX: false,
      zIndex: 10 + stickers.length,
    };
    setStickers((prev) => [...prev, newSticker]);
    setSelectedStickerId(id);
  };

  const handleAddCustomTextSticker = (e) => {
    e.preventDefault();
    if (!customTextValue.trim()) return;
    const id = nextStickerId();
    const isDarkBg = customTextColor === '#141416' || customTextColor === '#e11d48';
    const newSticker = {
      id,
      type: 'custom-text',
      text: customTextValue.trim(),
      bg: customTextColor,
      color: isDarkBg ? '#ffffff' : '#141416',
      fontStyle: customTextFont,
      x: 50,
      y: 50,
      size: 64,
      rotation: 0,
      flipX: false,
      zIndex: 10 + stickers.length,
    };
    setStickers((prev) => [...prev, newSticker]);
    setSelectedStickerId(id);
    setCustomTextValue('');
  };

  const handleUpdateSticker = (id, patch) => {
    setStickers((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleDuplicateSticker = (sticker) => {
    const id = nextStickerId();
    const clone = {
      ...sticker,
      id,
      x: Math.min(90, sticker.x + 8),
      y: Math.min(90, sticker.y + 8),
      zIndex: 10 + stickers.length,
    };
    setStickers((prev) => [...prev, clone]);
    setSelectedStickerId(id);
  };

  const handleDeleteSticker = (id) => {
    setStickers((prev) => prev.filter((s) => s.id !== id));
    if (selectedStickerId === id) setSelectedStickerId(null);
  };

  const selectedSticker = stickers.find((s) => s.id === selectedStickerId) || null;

  // Render clean PNG from stripRef
  const renderStripPng = async () => {
    if (!stripRef.current) return null;
    setSelectedStickerId(null);
    setIsExporting(true);

    // Allow React to commit clean state without selection outlines
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    try {
      return await toPng(stripRef.current, { pixelRatio: 3, cacheBust: true });
    } catch {
      // Fallback without cross-origin font embedding if blocked
      return await toPng(stripRef.current, { pixelRatio: 2, skipFonts: true });
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadStrip = async () => {
    try {
      const dataUrl = await renderStripPng();
      if (!dataUrl) return;
      const link = document.createElement('a');
      link.download = `snappop-${selectedLayout.id}-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.7 } });
    } catch (err) {
      console.error('Gagal mengekspor strip:', err);
    }
  };

  const handleSaveStripToGallery = async () => {
    try {
      const dataUrl = await renderStripPng();
      if (!dataUrl) return;
      onSaveToGallery({
        id: `strip-${Date.now()}`,
        title: stripTitle || selectedLayout.defaultTitle,
        layoutName: selectedLayout.name,
        frameName: selectedFrame.name,
        dataUrl,
        createdAt: new Date().toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2600);
    } catch (err) {
      console.error('Gagal menyimpan ke galeri:', err);
    }
  };

  const filteredStickers =
    stickerCategory === 'Semua'
      ? STICKER_PACKS
      : STICKER_PACKS.filter((s) => s.category === stickerCategory);

  const handleModeChange = (nextMode) => {
    setStudioMode(nextMode);
    if (nextMode === 'dual' && !selectedLayout.supportsDual) {
      const dualGrid = GRID_LAYOUTS.find((g) => g.id === 'grid-2x3');
      if (dualGrid) onSelectLayout(dualGrid);
    }
  };

  const hasAnyPhoto = myPhotos.some(Boolean) || friendPhotos.some(Boolean);

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 flex flex-col gap-6">
      {/* TOP WORKSPACE CONTROLS: MODE + GRID LAYOUTS */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 pb-4">
          <div className="flex flex-col gap-0.5">
            <h1 className="font-serif text-xl sm:text-2xl font-medium tracking-tight text-zinc-900">
              Bilik Kamera
            </h1>
            <p className="text-xs text-zinc-500">
              Pilih mau foto sendiri atau berdua, lalu tentukan format grid.
            </p>
          </div>

          {/* Mode Segmented Toggle */}
          <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-xl border border-zinc-200">
            <button
              type="button"
              onClick={() => handleModeChange('solo')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                studioMode === 'solo'
                  ? 'bg-white text-zinc-900 shadow-xs border border-zinc-200'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Sendiri
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('dual')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                studioMode === 'dual'
                  ? 'bg-white text-zinc-900 shadow-xs border border-zinc-200'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Bareng Teman
            </button>
          </div>
        </div>

        {/* 8 Varied Grid Layout Selector */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-700">
              Format Grid
            </span>
            <span className="text-xs text-zinc-500">
              {selectedLayout.name} · {selectedLayout.slots} foto
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {GRID_LAYOUTS.map((layout) => {
              const isSelected = selectedLayout.id === layout.id;
              const disabledInDual = studioMode === 'dual' && !layout.supportsDual;
              return (
                <button
                  key={layout.id}
                  type="button"
                  disabled={disabledInDual}
                  onClick={() => onSelectLayout(layout)}
                  className={`flex flex-col items-center justify-center gap-2 p-2.5 rounded-xl border text-center transition-all ${
                    isSelected
                      ? 'bg-[#ffe169]/35 border-zinc-900 text-zinc-900'
                      : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:border-zinc-400 hover:bg-white'
                  } ${disabledInDual ? 'opacity-40 cursor-not-allowed' : ''}`}
                >
                  <GridLayoutPreview layoutId={layout.id} active={isSelected} />
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold leading-tight whitespace-nowrap">
                      {layout.name}
                    </span>
                    <span className="text-[10px] text-zinc-500 leading-tight mt-0.5">
                      {layout.subtitle}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Collapsible Dual Room Panel (Only when Dual mode is selected) */}
        {studioMode === 'dual' && (
          <div className="bg-[#faf9f6] border border-zinc-200 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900">
                  Sambungkan Kamera Berdua
                </h3>
                <p className="text-xs text-zinc-500">
                  Isi nama buat bikin kode room, lalu kirim kodenya ke temanmu.
                </p>
              </div>
              {peerStatus && (
                <span className="text-xs font-medium text-zinc-700">{peerStatus}</span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Nama kamu (cth: Nadia)"
                  value={username}
                  disabled={!!myPeerId}
                  onChange={(e) => setUsername(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs font-medium bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900 disabled:bg-zinc-100"
                />
                <button
                  type="button"
                  onClick={initPeer}
                  disabled={!!myPeerId}
                  className="px-4 py-2 bg-zinc-900 text-white text-xs font-semibold rounded-lg hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {myPeerId ? 'Aktif' : 'Bikin Room'}
                </button>
              </div>

              <form onSubmit={connectToFriend} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Tempel kode room teman"
                  value={targetRoomCode}
                  onChange={(e) => setTargetRoomCode(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs font-medium bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#ffe169] text-zinc-900 border border-zinc-900 text-xs font-semibold rounded-lg hover:brightness-95 whitespace-nowrap shrink-0"
                >
                  Masuk
                </button>
              </form>
            </div>

            {myPeerId && (
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-zinc-200">
                <div className="text-xs text-zinc-700">
                  Kode room kamu:{' '}
                  <span className="font-mono font-semibold text-zinc-900 select-all">{myPeerId}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(myPeerId);
                    setCopiedId(true);
                    setTimeout(() => setCopiedId(false), 1800);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 text-zinc-900 rounded-md whitespace-nowrap"
                >
                  {copiedId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId ? 'Tersalin' : 'Salin Kode'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MAIN TWO-COLUMN STUDIO WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: VIEWFINDER, CAMERA CONTROLS, FILTERS */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Camera Viewfinder Card */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between text-xs text-zinc-600">
              <div className="flex items-center gap-2 font-medium">
                <span className="font-semibold text-zinc-900">Layar Kamera</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {filledCountForMe}/{maxSlotsForMe} terisi
                </span>
                {targetSlotIndex !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-rose-600">
                      Ulang slot #{targetSlotIndex + 1}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsCameraMirrored((prev) => !prev)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                    isCameraMirrored
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                  Mirror
                </button>
                <button
                  type="button"
                  onClick={() => setSoundEnabled((prev) => !prev)}
                  title={soundEnabled ? 'Matikan suara shutter' : 'Nyalakan suara shutter'}
                  className="p-1.5 rounded-lg border border-zinc-200 text-zinc-700 hover:border-zinc-400 bg-white"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Live Video Viewport */}
            <div
              className={`relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-zinc-950 border border-zinc-900 grid ${
                studioMode === 'dual' && connectedFriend ? 'grid-cols-2 gap-0.5' : 'grid-cols-1'
              }`}
            >
              {/* Camera Flash */}
              {showFlash && (
                <div className="absolute inset-0 z-40 bg-white animate-camera-flash pointer-events-none" />
              )}

              {/* Countdown Overlay */}
              {countdown !== null && (
                <div className="absolute inset-0 z-30 bg-black/40 backdrop-blur-[2px] flex items-center justify-center pointer-events-none">
                  <span className="text-8xl font-extrabold text-[#ffe169] font-mono tabular-nums drop-shadow-md">
                    {countdown}
                  </span>
                </div>
              )}

              {/* Local Webcam or Fallback */}
              <div className="relative w-full h-full overflow-hidden">
                {!cameraError ? (
                  <>
                    <Webcam
                      audio={false}
                      ref={webcamRef}
                      mirrored={isCameraMirrored}
                      screenshotFormat="image/jpeg"
                      screenshotQuality={0.92}
                      videoConstraints={{ facingMode: 'user', width: 1280, height: 960 }}
                      onUserMedia={() => setCameraError(false)}
                      onUserMediaError={() => setCameraError(true)}
                      style={{
                        filter: selectedFilter.cssFilter === 'none' ? undefined : selectedFilter.cssFilter,
                      }}
                      className="w-full h-full object-cover"
                    />
                    <FilterOverlay filter={selectedFilter} />
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 bg-zinc-900 text-white gap-3">
                    <Camera className="w-9 h-9 text-zinc-400" />
                    <div className="max-w-xs flex flex-col gap-1">
                      <p className="text-sm font-semibold">Kamera belum nyala</p>
                      <p className="text-xs text-zinc-400">
                        Cek izin kamera browser, atau langsung upload foto dari galeri HP/laptop kamu.
                      </p>
                    </div>
                    <label className="mt-1 inline-flex items-center gap-2 px-4 py-2 bg-[#ffe169] text-zinc-900 text-xs font-semibold rounded-lg cursor-pointer hover:brightness-95">
                      <ImagePlus className="w-4 h-4" />
                      Pilih Foto dari Galeri
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleBulkUpload}
                      />
                    </label>
                  </div>
                )}

                {studioMode === 'dual' && (
                  <span className="absolute bottom-2.5 left-2.5 z-10 bg-black/70 text-white px-2 py-0.5 rounded text-[11px] font-medium">
                    {username || 'Anda'}
                  </span>
                )}
              </div>

              {/* Remote Friend WebRTC Feed */}
              {studioMode === 'dual' && connectedFriend && (
                <div className="relative w-full h-full overflow-hidden">
                  <video
                    ref={friendVideoRef}
                    autoPlay
                    playsInline
                    style={{
                      filter: selectedFilter.cssFilter === 'none' ? undefined : selectedFilter.cssFilter,
                    }}
                    className="w-full h-full object-cover"
                  />
                  <FilterOverlay filter={selectedFilter} />
                  <span className="absolute bottom-2.5 left-2.5 z-10 bg-black/70 text-white px-2 py-0.5 rounded text-[11px] font-medium">
                    {connectedFriend.name}
                  </span>
                </div>
              )}
            </div>

            {/* Camera Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {/* Timer Selector */}
                <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-xl border border-zinc-200">
                  {[1, 3, 5, 10].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setTimerDelay(sec)}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg tabular-nums transition-colors ${
                        timerDelay === sec
                          ? 'bg-white text-zinc-900 shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>

                {/* Capture Mode Selector */}
                <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-xl border border-zinc-200">
                  <button
                    type="button"
                    onClick={() => setCaptureMode('auto')}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      captureMode === 'auto'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    Auto Burst
                  </button>
                  <button
                    type="button"
                    onClick={() => setCaptureMode('manual')}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      captureMode === 'manual'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    1 per 1
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Upload photos directly */}
                <label
                  title="Upload foto dari perangkat"
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-zinc-200 bg-white hover:border-zinc-400 text-xs font-semibold text-zinc-800 cursor-pointer whitespace-nowrap"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span className="hidden sm:inline">Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleBulkUpload}
                  />
                </label>

                <button
                  type="button"
                  onClick={handleResetSession}
                  title="Reset semua foto"
                  className="p-2.5 rounded-xl border border-zinc-200 bg-white hover:border-zinc-400 text-zinc-700"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleMainShutter}
                  disabled={cameraError || isCapturing || (filledCountForMe >= maxSlotsForMe && targetSlotIndex === null)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:opacity-45 text-white text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0"
                >
                  <Camera className="w-4 h-4" />
                  {isCapturing
                    ? 'Siap-siap...'
                    : targetSlotIndex !== null
                      ? `Jepret Slot #${targetSlotIndex + 1}`
                      : filledCountForMe >= maxSlotsForMe
                        ? 'Slot Penuh'
                        : captureMode === 'auto'
                          ? `Mulai Sesi (${maxSlotsForMe - filledCountForMe}x)`
                          : `Jepret #${filledCountForMe + 1}`}
                </button>
              </div>
            </div>
          </div>

          {/* Filter Strip Card */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-zinc-800">
                Filter &amp; Tone Kamera
              </span>
              <span className="text-xs text-zinc-500">
                <span className="font-semibold text-zinc-800">{selectedFilter.name}</span>
                {selectedFilter.tagline ? ` · ${selectedFilter.tagline}` : ''}
              </span>
            </div>

            <div className="flex items-center gap-1 overflow-x-auto pb-1">
              {FILTER_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    filterCategory === cat
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2 max-h-[220px] overflow-y-auto pr-1">
              {FILTERS.filter((f) => {
                if (filterCategory === 'Semua') return true;
                if (filterCategory === 'Trending') return Boolean(f.isTrending);
                return f.category === filterCategory;
              }).map((filter) => {
                const active = selectedFilter.id === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setSelectedFilter(filter)}
                    title={filter.tagline ? `${filter.name} — ${filter.tagline}` : filter.name}
                    className={`relative flex flex-col items-center gap-1.5 p-2 rounded-xl border text-center transition-all ${
                      active
                        ? 'border-zinc-900 bg-[#ffe169]/30 text-zinc-900'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    {filter.isTrending && (
                      <span
                        aria-label="Lagi tren"
                        className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-500"
                      />
                    )}
                    <span
                      className={`w-7 h-7 rounded-full border border-zinc-300 shadow-2xs ${filter.swatchClass || ''}`}
                      style={filter.swatchGradient ? { background: filter.swatchGradient } : undefined}
                    />
                    <span className="text-[10px] font-semibold leading-tight whitespace-nowrap truncate w-full">
                      {filter.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: INSPECTOR + INTERACTIVE STRIP CANVAS + EXPORT */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Inspector Panel (Frame / Stickers / Text) */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
            <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-xl border border-zinc-200">
              <button
                type="button"
                onClick={() => setInspectorTab('frame')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  inspectorTab === 'frame'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Bingkai
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab('sticker')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  inspectorTab === 'sticker'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Stiker ({stickers.length})
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab('text')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  inspectorTab === 'text'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                Teks
              </button>
            </div>

            {/* TAB 1: FRAME & STYLE */}
            {inspectorTab === 'frame' && (
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {FRAME_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFrameCategory(cat)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                        frameCategory === cat
                          ? 'bg-zinc-900 text-white'
                          : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-[210px] overflow-y-auto pr-1">
                  {FRAME_THEMES.filter(
                    (f) => frameCategory === 'Semua' || f.category === frameCategory
                  ).map((frame) => {
                    const active = selectedFrame.id === frame.id;
                    return (
                      <button
                        key={frame.id}
                        type="button"
                        onClick={() => onSelectFrame(frame)}
                        title={`${frame.name} (${frame.category})`}
                        className={`flex flex-col items-center gap-1.5 p-1.5 rounded-xl border transition-all ${
                          active
                            ? 'border-zinc-900 bg-zinc-100'
                            : 'border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg border border-zinc-300 ${frame.patternClass}`}
                          style={frame.patternClass ? undefined : { background: frame.swatch }}
                        />
                        <span className="text-[10px] font-medium text-zinc-800 truncate w-full text-center">
                          {frame.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-100">
                  <button
                    type="button"
                    onClick={() => setPhotoRadius((r) => (r === 'rounded' ? 'sharp' : 'rounded'))}
                    className="py-2 px-3 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-800 hover:border-zinc-400 bg-zinc-50"
                  >
                    Sudut Foto: {photoRadius === 'rounded' ? 'Rounded' : 'Tajam'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoGap((g) => (g === 'normal' ? 'tight' : 'normal'))}
                    className="py-2 px-3 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-800 hover:border-zinc-400 bg-zinc-50"
                  >
                    Jarak Grid: {photoGap === 'normal' ? 'Standar' : 'Rapat'}
                  </button>
                </div>

                {studioMode === 'dual' && selectedLayout.supportsDual && (
                  <button
                    type="button"
                    onClick={() => setSwapLayout((prev) => !prev)}
                    className="w-full py-2 px-3 rounded-lg border border-zinc-200 bg-zinc-50 hover:border-zinc-400 text-xs font-semibold text-zinc-800 flex items-center justify-center gap-2"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    Tukar Posisi Kolom Kiri / Kanan
                  </button>
                )}
              </div>
            )}

            {/* TAB 2: INTERACTIVE STICKER PACKS */}
            {inspectorTab === 'sticker' && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {STICKER_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setStickerCategory(cat)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                        stickerCategory === cat
                          ? 'bg-zinc-900 text-white'
                          : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-4 gap-2 max-h-[210px] overflow-y-auto pr-1">
                  {filteredStickers.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleAddPresetSticker(preset)}
                      className="flex flex-col items-center justify-center gap-1 p-2 rounded-xl border border-zinc-200 bg-[#faf9f6] hover:border-zinc-900 hover:bg-[#ffe169]/25 transition-all min-h-[68px]"
                    >
                      <div className="scale-[0.65] origin-center pointer-events-none">
                        <StickerArt sticker={{ type: 'preset', presetId: preset.id, size: 48 }} />
                      </div>
                      <span className="text-[10px] font-medium text-zinc-700 truncate w-full text-center">
                        {preset.name}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Selected Sticker Transform Controls */}
                {selectedSticker ? (
                  <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-900">Edit Stiker</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateSticker(selectedSticker.id, { flipX: !selectedSticker.flipX })
                          }
                          title="Balik Horizontal"
                          className="p-1.5 rounded-md bg-white border border-zinc-200 text-zinc-700 hover:border-zinc-400"
                        >
                          <FlipHorizontal2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateSticker(selectedSticker)}
                          title="Duplikat Stiker"
                          className="p-1.5 rounded-md bg-white border border-zinc-200 text-zinc-700 hover:border-zinc-400"
                        >
                          <CopyPlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSticker(selectedSticker.id)}
                          title="Hapus Stiker"
                          className="p-1.5 rounded-md bg-white border border-rose-200 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="flex flex-col gap-1 text-[11px] font-medium text-zinc-700">
                        <span className="flex justify-between">
                          <span>Ukuran</span>
                          <span className="font-mono tabular-nums">{selectedSticker.size}px</span>
                        </span>
                        <input
                          type="range"
                          min={28}
                          max={120}
                          value={selectedSticker.size || 54}
                          onChange={(e) =>
                            handleUpdateSticker(selectedSticker.id, { size: Number(e.target.value) })
                          }
                          className="accent-zinc-900"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-[11px] font-medium text-zinc-700">
                        <span className="flex justify-between">
                          <span className="inline-flex items-center gap-1">
                            <RotateCw className="w-3 h-3" /> Putar
                          </span>
                          <span className="font-mono tabular-nums">{selectedSticker.rotation || 0}°</span>
                        </span>
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          value={selectedSticker.rotation || 0}
                          onChange={(e) =>
                            handleUpdateSticker(selectedSticker.id, {
                              rotation: Number(e.target.value),
                            })
                          }
                          className="accent-zinc-900"
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs text-zinc-500 pt-1">
                    <span>Tap stiker buat nambah, lalu geser langsung di atas strip foto.</span>
                    {stickers.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setStickers([])}
                        className="text-rose-600 font-semibold hover:underline whitespace-nowrap ml-2"
                      >
                        Bersihkan
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: CUSTOM CAPTION & TEXT STICKER */}
            {inspectorTab === 'text' && (
              <div className="flex flex-col gap-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="flex flex-col gap-1 text-xs font-semibold text-zinc-700">
                    Judul Header Strip
                    <input
                      type="text"
                      maxLength={32}
                      placeholder={selectedLayout.defaultTitle}
                      value={stripTitle}
                      onChange={(e) => setStripTitle(e.target.value)}
                      className="px-3 py-2 text-xs font-medium bg-zinc-50 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-zinc-700">
                    Subjudul / Catatan
                    <input
                      type="text"
                      maxLength={36}
                      placeholder="cth: Besties Day Out"
                      value={stripSubtitle}
                      onChange={(e) => setStripSubtitle(e.target.value)}
                      className="px-3 py-2 text-xs font-medium bg-zinc-50 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                    />
                  </label>
                </div>

                <label className="flex items-center justify-between px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs font-semibold text-zinc-800 cursor-pointer">
                  <span>Tampilkan Tanggal di Bawah Strip</span>
                  <input
                    type="checkbox"
                    checked={showDateStamp}
                    onChange={(e) => setShowDateStamp(e.target.checked)}
                    className="w-4 h-4 accent-zinc-900"
                  />
                </label>

                <form
                  onSubmit={handleAddCustomTextSticker}
                  className="pt-3 border-t border-zinc-100 flex flex-col gap-2.5"
                >
                  <span className="text-xs font-semibold text-zinc-900">
                    Bikin Stiker Teks Sendiri
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={24}
                      placeholder="Tulis teks (cth: SLAY!)"
                      value={customTextValue}
                      onChange={(e) => setCustomTextValue(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs font-medium bg-zinc-50 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-zinc-900 text-white text-xs font-semibold rounded-lg hover:bg-zinc-800 whitespace-nowrap"
                    >
                      Tempel
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {['#ffe169', '#ffd6e0', '#a5ecea', '#ffffff', '#141416', '#e11d48'].map(
                        (hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => setCustomTextColor(hex)}
                            style={{ backgroundColor: hex }}
                            className={`w-5 h-5 rounded-full border ${
                              customTextColor === hex
                                ? 'border-zinc-900 ring-2 ring-zinc-900 ring-offset-1'
                                : 'border-zinc-300'
                            }`}
                          />
                        )
                      )}
                    </div>

                    <div className="flex items-center gap-1 bg-zinc-100 p-0.5 rounded-lg border border-zinc-200">
                      {[
                        { id: 'sans', label: 'Sans' },
                        { id: 'serif', label: 'Serif' },
                        { id: 'mono', label: 'Mono' },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setCustomTextFont(f.id)}
                          className={`px-2 py-1 text-[11px] font-semibold rounded-md ${
                            customTextFont === f.id ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* LIVE PHOTO STRIP CANVAS PREVIEW */}
          <div className="bg-[#f1efe9] border border-zinc-200 rounded-2xl p-6 flex flex-col items-center gap-5">
            <PhotoStripCanvas
              stripRef={stripRef}
              layout={selectedLayout}
              frame={selectedFrame}
              filter={selectedFilter}
              photos={{ mine: myPhotos, friend: friendPhotos }}
              stickers={stickers}
              selectedStickerId={selectedStickerId}
              onSelectSticker={setSelectedStickerId}
              onUpdateSticker={handleUpdateSticker}
              stripTitle={stripTitle}
              stripSubtitle={stripSubtitle}
              showDateStamp={showDateStamp}
              photoRadius={photoRadius}
              photoGap={photoGap}
              isDualMode={studioMode === 'dual'}
              myName={username}
              friendName={connectedFriend?.name}
              swapLayout={swapLayout}
              isExporting={isExporting}
              onRetakeSlot={handleRetakeSlot}
              onUploadToSlot={handleUploadToSlot}
              onClearSlot={handleClearSlot}
            />

            {/* Export Actions */}
            <div className="w-full max-w-[356px] flex flex-col gap-2">
              <button
                type="button"
                onClick={handleDownloadStrip}
                disabled={!hasAnyPhoto || isExporting}
                className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:opacity-45 text-white text-sm font-semibold transition-all"
              >
                <Download className="w-4 h-4" />
                {isExporting ? 'Menyiapkan gambar...' : 'Download PNG'}
              </button>

              <button
                type="button"
                onClick={handleSaveStripToGallery}
                disabled={!hasAnyPhoto || isExporting}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-white hover:bg-zinc-50 disabled:opacity-45 border border-zinc-300 text-zinc-900 text-xs font-semibold transition-all"
              >
                <Save className="w-3.5 h-3.5" />
                {savedNotice ? 'Masuk ke Galeri!' : 'Simpan ke Galeri'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
