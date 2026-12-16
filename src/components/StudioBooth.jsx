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
  Film,
  FlipHorizontal2,
  ImagePlus,
  Layers,
  Lightbulb,
  Pencil,
  Play,
  Printer,
  RefreshCw,
  RotateCw,
  Save,
  Share2,
  Shuffle,
  Sparkles,
  Square,
  SwitchCamera,
  Trash2,
  Type,
  Undo2,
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
  POSE_PROMPT_DECKS,
  DEFAULT_FRAME_META,
  DOODLE_COLORS,
} from '../data/boothPresets';
import { GridLayoutPreview } from './GridLayoutPreview';
import { StickerArt } from './StickerArt';
import { PhotoStripCanvas } from './PhotoStripCanvas';
import { FilterOverlay } from './FilterOverlay';
import { InteractiveFrameControls } from './InteractiveFrameChrome';
import { playCountdownBeep, playShutterSound } from '../utils/sound';
import {
  build4RPrintSheetDataUrl,
  buildAnimatedStripGifBlob,
  dataUrlToBlob,
  shareOrCopyImage,
} from '../utils/exportMedia';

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
  const clipIntervalRef = useRef(null);
  const clipBufferRef = useRef([]);
  const clipCanvasRef = useRef(null);
  const myPhotosRef = useRef([]);
  const isMirroredRef = useRef(true);

  // Studio Mode
  const [studioMode, setStudioMode] = useState('solo'); // 'solo' | 'dual'
  const [captureMode, setCaptureMode] = useState('auto'); // 'auto' | 'manual'
  const [inspectorTab, setInspectorTab] = useState('frame'); // 'frame' | 'sticker' | 'text'
  const [mobileTab, setMobileTab] = useState('camera'); // 'camera' | 'edit'

  // Camera & Media States
  const [cameraError, setCameraError] = useState(false);
  const [facingMode, setFacingMode] = useState('user'); // 'user' | 'environment'
  const [isCameraMirrored, setIsCameraMirrored] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showPosePrompts, setShowPosePrompts] = useState(true);
  const [poseDeckIndex, setPoseDeckIndex] = useState(0);
  const [timerDelay, setTimerDelay] = useState(3);
  const [countdown, setCountdown] = useState(null);
  const [showFlash, setShowFlash] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [targetSlotIndex, setTargetSlotIndex] = useState(null);

  // Photos & Live Clips
  const [myPhotos, setMyPhotos] = useState([]);
  const [friendPhotos, setFriendPhotos] = useState([]);
  const [myLiveClips, setMyLiveClips] = useState([]);
  const [isLivePreviewPlaying, setIsLivePreviewPlaying] = useState(false);
  const [livePreviewFrame, setLivePreviewFrame] = useState(0);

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

  // Stickers & Interactive Frame / Doodle
  const [frameMeta, setFrameMeta] = useState(DEFAULT_FRAME_META);
  const [doodleStrokes, setDoodleStrokes] = useState([]);
  const [doodleColor, setDoodleColor] = useState(DOODLE_COLORS[0].hex);
  const [doodleWidth, setDoodleWidth] = useState(3.5);
  const [stickers, setStickers] = useState([]);
  const [selectedStickerId, setSelectedStickerId] = useState(null);
  const [stickerCategory, setStickerCategory] = useState('Semua');
  const [customTextValue, setCustomTextValue] = useState('');
  const [customTextColor, setCustomTextColor] = useState('#ffe169');
  const [customTextFont, setCustomTextFont] = useState('sans');

  const handleUpdateFrameMeta = (patch) => {
    setFrameMeta((prev) => ({ ...prev, ...patch }));
  };

  const handleAddDoodleStroke = (stroke) => {
    setDoodleStrokes((prev) => [...prev, stroke]);
  };

  const isDrawingMode = inspectorTab === 'doodle';

  // Export & Save Feedback
  const [isExporting, setIsExporting] = useState(false);
  const [exportMode, setExportMode] = useState('normal'); // 'normal' | 'strip' | 'overlay'
  const [isExportingGif, setIsExportingGif] = useState(false);
  const [isExporting4R, setIsExporting4R] = useState(false);
  const [shareNotice, setShareNotice] = useState('');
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

  useEffect(() => {
    myPhotosRef.current = myPhotos;
  }, [myPhotos]);

  useEffect(() => {
    isMirroredRef.current = isCameraMirrored;
  }, [isCameraMirrored]);

  const hasAnyLiveClip = myLiveClips.some((clip) => Array.isArray(clip) && clip.length > 0);

  useEffect(() => {
    if (!isLivePreviewPlaying || !hasAnyLiveClip) return undefined;
    const id = setInterval(() => {
      setLivePreviewFrame((prev) => prev + 1);
    }, 140);
    return () => clearInterval(id);
  }, [isLivePreviewPlaying, hasAnyLiveClip]);

  const stopClipBuffer = useCallback(() => {
    if (clipIntervalRef.current) {
      clearInterval(clipIntervalRef.current);
      clipIntervalRef.current = null;
    }
  }, []);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (nextShotTimeoutRef.current) clearTimeout(nextShotTimeoutRef.current);
      stopClipBuffer();
    };
  }, [stopClipBuffer]);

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

  const captureTinyFrame = useCallback(() => {
    const video = webcamRef.current?.video;
    if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return;

    if (!clipCanvasRef.current) {
      clipCanvasRef.current = document.createElement('canvas');
      clipCanvasRef.current.width = 480;
      clipCanvasRef.current.height = 360;
    }
    const canvas = clipCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const vRatio = video.videoWidth / video.videoHeight;
    const cRatio = canvas.width / canvas.height;
    let sx = 0;
    let sy = 0;
    let sw = video.videoWidth;
    let sh = video.videoHeight;

    if (vRatio > cRatio) {
      sw = video.videoHeight * cRatio;
      sx = (video.videoWidth - sw) / 2;
    } else {
      sh = video.videoWidth / cRatio;
      sy = (video.videoHeight - sh) / 2;
    }

    ctx.save();
    if (isMirroredRef.current) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    const frameUrl = canvas.toDataURL('image/jpeg', 0.72);
    clipBufferRef.current.push(frameUrl);
    if (clipBufferRef.current.length > 9) {
      clipBufferRef.current.shift();
    }
  }, []);

  const startClipBuffer = useCallback(() => {
    stopClipBuffer();
    clipBufferRef.current = [];
    captureTinyFrame();
    clipIntervalRef.current = setInterval(captureTinyFrame, 150);
  }, [captureTinyFrame, stopClipBuffer]);

  // Capture 1 frame into either targetSlotIndex or next empty slot
  const executeCapture = useCallback(
    (explicitSlot = null) => {
      stopClipBuffer();
      if (!webcamRef.current) return null;
      const imgSrc = webcamRef.current.getScreenshot();
      if (!imgSrc) return null;

      triggerShutterEffects();

      const maxMine =
        studioMode === 'dual' && selectedLayout.supportsDual
          ? Math.ceil(selectedLayout.slots / 2)
          : selectedLayout.slots;
      const next = [...myPhotosRef.current];
      let placedIndex = -1;

      if (explicitSlot !== null && explicitSlot < maxMine) {
        placedIndex = explicitSlot;
      } else {
        const firstEmpty = next.findIndex((item) => !item);
        if (firstEmpty !== -1 && firstEmpty < maxMine) {
          placedIndex = firstEmpty;
        } else if (next.length < maxMine) {
          placedIndex = next.length;
        }
      }

      if (placedIndex !== -1) {
        next[placedIndex] = imgSrc;
        myPhotosRef.current = next;
        setMyPhotos(next);

        const buffered = [...clipBufferRef.current, imgSrc];
        clipBufferRef.current = [];
        setMyLiveClips((prev) => {
          const nextClips = [...prev];
          nextClips[placedIndex] = buffered;
          return nextClips;
        });
      }

      if (dataConn) {
        dataConn.send({ type: 'PHOTO_SHOT', image: imgSrc });
      }
      return imgSrc;
    },
    [dataConn, selectedLayout, stopClipBuffer, studioMode, triggerShutterEffects]
  );

  // Single shot countdown
  const runSingleShotSequence = useCallback(
    (delay, explicitSlot = null) => {
      if (timerRef.current) clearInterval(timerRef.current);
      setIsCapturing(true);
      startClipBuffer();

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
    [executeCapture, soundEnabled, startClipBuffer]
  );

  // Auto burst countdown across remaining slots
  const runBurstSequence = useCallback(
    (delay, totalShotsNeeded) => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (nextShotTimeoutRef.current) clearTimeout(nextShotTimeoutRef.current);

      setIsCapturing(true);
      let shotsTaken = 0;

      const startNextShot = () => {
        startClipBuffer();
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
    [executeCapture, soundEnabled, startClipBuffer]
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

  const shutterActionRef = useRef(handleMainShutter);
  useEffect(() => {
    shutterActionRef.current = handleMainShutter;
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code !== 'Space' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        tag === 'BUTTON' ||
        e.target?.isContentEditable
      ) {
        return;
      }
      if (cameraError || isCapturing) return;
      if (filledCountForMe >= maxSlotsForMe && targetSlotIndex === null) return;
      e.preventDefault();
      shutterActionRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cameraError, isCapturing, filledCountForMe, maxSlotsForMe, targetSlotIndex]);

  const handleResetSession = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (nextShotTimeoutRef.current) clearTimeout(nextShotTimeoutRef.current);
    stopClipBuffer();
    setCountdown(null);
    setIsCapturing(false);
    setTargetSlotIndex(null);
    setMyPhotos([]);
    myPhotosRef.current = [];
    setFriendPhotos([]);
    setMyLiveClips([]);
    setIsLivePreviewPlaying(false);
    if (dataConn) {
      dataConn.send({ type: 'RESET_PHOTOS' });
    }
  };

  const handleToggleFacingMode = () => {
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    setCameraError(false);
    setIsCameraMirrored(nextFacing === 'user');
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
    setMobileTab('camera');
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
        setMyLiveClips((prev) => {
          const next = [...prev];
          next[targetIdx] = null;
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
      setMyLiveClips((prev) => {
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
  const renderStripPng = async (pixelRatio = 3) => {
    if (!stripRef.current) return null;
    setSelectedStickerId(null);
    setIsExporting(true);
    setExportMode('strip');

    // Allow React to commit clean state without selection outlines
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    try {
      return await toPng(stripRef.current, { pixelRatio, cacheBust: true });
    } catch {
      // Fallback without cross-origin font embedding if blocked
      return await toPng(stripRef.current, { pixelRatio: Math.min(2, pixelRatio), skipFonts: true });
    } finally {
      setExportMode('normal');
      setIsExporting(false);
    }
  };

  const handleDownloadStrip = async () => {
    try {
      const dataUrl = await renderStripPng(3);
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

  const handleDownload4RPrint = async () => {
    if (isExporting || isExporting4R) return;
    setIsExporting4R(true);
    try {
      const stripPng = await renderStripPng(3);
      if (!stripPng) return;
      const isNarrowStrip = selectedLayout.cols === 1 && selectedLayout.type !== 'duo-wide';
      const sheetDataUrl = await build4RPrintSheetDataUrl(stripPng, isNarrowStrip);
      const link = document.createElement('a');
      link.download = `snappop-4r-print-${selectedLayout.id}-${Date.now()}.png`;
      link.href = sheetDataUrl;
      link.click();
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
    } catch (err) {
      console.error('Gagal membuat lembar cetak 4R:', err);
    } finally {
      setIsExporting4R(false);
    }
  };

  const handleDownloadGif = async () => {
    if (!stripRef.current || !hasAnyLiveClip || isExporting || isExportingGif) return;
    setIsExportingGif(true);
    setSelectedStickerId(null);
    setIsLivePreviewPlaying(false);

    try {
      const stripEl = stripRef.current;
      const stripRect = stripEl.getBoundingClientRect();
      const slotElements = stripEl.querySelectorAll('[data-slot-index]');
      const slotRects = Array.from(slotElements).map((el) => {
        const r = el.getBoundingClientRect();
        const computed = window.getComputedStyle(el);
        return {
          index: Number(el.getAttribute('data-slot-index')),
          x: r.left - stripRect.left,
          y: r.top - stripRect.top,
          width: r.width,
          height: r.height,
          borderRadius: parseFloat(computed.borderTopLeftRadius) || 0,
        };
      });

      setIsExporting(true);
      setExportMode('strip');
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

      let baseStripDataUrl;
      try {
        baseStripDataUrl = await toPng(stripEl, { pixelRatio: 2, cacheBust: true });
      } catch {
        baseStripDataUrl = await toPng(stripEl, { pixelRatio: 1.5, skipFonts: true });
      }

      let overlayDataUrl = null;
      if (stickers.length > 0 || selectedFrame.decorType || doodleStrokes.length > 0) {
        setExportMode('overlay');
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        try {
          overlayDataUrl = await toPng(stripEl, { pixelRatio: 2, cacheBust: true });
        } catch {
          overlayDataUrl = await toPng(stripEl, { pixelRatio: 1.5, skipFonts: true });
        }
      }

      setExportMode('normal');
      setIsExporting(false);

      const gifBlob = await buildAnimatedStripGifBlob({
        baseStripDataUrl,
        overlayDataUrl,
        stripRect,
        slotRects,
        liveClips: { mine: myLiveClips, friend: [] },
        filter: selectedFilter,
        isDualMode: studioMode === 'dual' && selectedLayout.supportsDual,
        swapLayout,
      });

      const gifUrl = URL.createObjectURL(gifBlob);
      const link = document.createElement('a');
      link.download = `snappop-live-${selectedLayout.id}-${Date.now()}.gif`;
      link.href = gifUrl;
      link.click();
      setTimeout(() => URL.revokeObjectURL(gifUrl), 1500);
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.7 } });
    } catch (err) {
      console.error('Gagal mengekspor GIF bergerak:', err);
    } finally {
      setExportMode('normal');
      setIsExporting(false);
      setIsExportingGif(false);
    }
  };

  const handleShareStrip = async () => {
    try {
      const dataUrl = await renderStripPng(3);
      if (!dataUrl) return;
      const blob = await dataUrlToBlob(dataUrl);
      const result = await shareOrCopyImage({
        blob,
        filename: `snappop-${selectedLayout.id}-${Date.now()}.png`,
        title: stripTitle || selectedLayout.defaultTitle,
        text: 'Hasil foto strip dari SnapPop Studio!',
      });

      if (result === 'shared') {
        setShareNotice('Berhasil dibagikan!');
      } else if (result === 'copied') {
        setShareNotice('Disalin ke clipboard!');
      } else if (result === 'downloaded') {
        setShareNotice('PNG diunduh!');
      }
      if (result !== 'cancelled') {
        setTimeout(() => setShareNotice(''), 2600);
      }
    } catch (err) {
      console.error('Gagal membagikan strip:', err);
    }
  };

  const handleSaveStripToGallery = async () => {
    try {
      const dataUrl = await renderStripPng(3);
      if (!dataUrl) return;
      await onSaveToGallery({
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
        createdAtMs: Date.now(),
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
    <div className="max-w-[1380px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 flex flex-col gap-4 sm:gap-6">
      {/* MOBILE STUDIO WORKSPACE SWITCHER */}
      <div className="lg:hidden sticky top-14 z-40 -mx-3.5 px-3.5 py-2 bg-[#faf9f6]/95 backdrop-blur-sm border-b border-zinc-200">
        <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-200/75 rounded-xl border border-zinc-200">
          <button
            type="button"
            onClick={() => setMobileTab('camera')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
              mobileTab === 'camera'
                ? 'bg-white text-zinc-900 shadow-xs'
                : 'text-zinc-600'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Kamera &amp; Filter</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
              mobileTab === 'edit'
                ? 'bg-white text-zinc-900 shadow-xs'
                : 'text-zinc-600'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Strip &amp; Edit</span>
            <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-zinc-900 text-white text-[10px] font-mono tabular-nums leading-none">
              {filledCountForMe}/{maxSlotsForMe}
            </span>
          </button>
        </div>
      </div>

      {/* TOP WORKSPACE CONTROLS: MODE + GRID LAYOUTS */}
      <div
        className={`${
          mobileTab === 'camera' ? 'flex' : 'hidden lg:flex'
        } bg-white border border-zinc-200 rounded-2xl p-3.5 sm:p-5 flex-col gap-3.5 sm:gap-4`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-3 sm:pb-4">
          <div className="flex flex-col gap-0.5">
            <h1 className="font-serif text-lg sm:text-2xl font-medium tracking-tight text-zinc-900">
              Bilik Kamera
            </h1>
            <p className="text-xs text-zinc-500">
              Pilih mode foto dan format grid yang kamu mau.
            </p>
          </div>

          {/* Mode Segmented Toggle */}
          <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-xl border border-zinc-200 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => handleModeChange('solo')}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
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
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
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

        {/* 8 Varied Grid Layout Selector (Horizontal rail on mobile, Grid on sm+) */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-700">
              Format Grid
            </span>
            <span className="text-xs text-zinc-500">
              {selectedLayout.name} · {selectedLayout.slots} foto
            </span>
          </div>
          <div className="flex overflow-x-auto no-scrollbar gap-2 pb-1 snap-x sm:grid sm:grid-cols-4 lg:grid-cols-8 sm:overflow-visible sm:pb-0">
            {GRID_LAYOUTS.map((layout) => {
              const isSelected = selectedLayout.id === layout.id;
              const disabledInDual = studioMode === 'dual' && !layout.supportsDual;
              return (
                <button
                  key={layout.id}
                  type="button"
                  disabled={disabledInDual}
                  onClick={() => onSelectLayout(layout)}
                  className={`min-w-[104px] shrink-0 snap-start sm:min-w-0 flex flex-col items-center justify-center gap-1.5 sm:gap-2 p-2.5 rounded-xl border text-center transition-all ${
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
                    <span className="text-[10px] text-zinc-500 leading-tight mt-0.5 whitespace-nowrap">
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* LEFT COLUMN: VIEWFINDER, CAMERA CONTROLS, FILTERS */}
        <div
          className={`${
            mobileTab === 'camera' ? 'flex' : 'hidden lg:flex'
          } lg:col-span-7 lg:sticky lg:top-20 flex-col gap-4 sm:gap-5`}
        >
          {/* Camera Viewfinder Card */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-3.5 sm:p-5 flex flex-col gap-3 sm:gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-zinc-600">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-medium">
                <span className="font-semibold text-zinc-900">Layar Kamera</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {filledCountForMe}/{maxSlotsForMe} terisi
                </span>
                {targetSlotIndex !== null ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-rose-600">
                      Ulang slot #{targetSlotIndex + 1}
                    </span>
                  </>
                ) : (
                  !cameraError &&
                  filledCountForMe < maxSlotsForMe && (
                    <span className="hidden lg:inline text-[11px] text-zinc-400">
                      · Spasi untuk jepret
                    </span>
                  )
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleFacingMode}
                  title="Ganti kamera depan / belakang"
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                    facingMode === 'environment'
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <SwitchCamera className="w-3.5 h-3.5" />
                  {facingMode === 'user' ? 'Depan' : 'Belakang'}
                </button>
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
                  onClick={() => setShowPosePrompts((prev) => !prev)}
                  title="Tampilkan / sembunyikan ide pose otomatis"
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                    showPosePrompts
                      ? 'bg-[#ffe169]/45 text-zinc-900 border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  Pose
                </button>
                <button
                  type="button"
                  onClick={() => setSoundEnabled((prev) => !prev)}
                  title={soundEnabled ? 'Matikan suara shutter' : 'Nyalakan suara shutter'}
                  className="p-1.5 rounded-lg border border-zinc-200 text-zinc-700 hover:border-zinc-400 bg-white ml-auto sm:ml-0"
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

              {/* Automatic Pose Prompt Pill */}
              {(() => {
                const nextEmptyIdx = myPhotos.findIndex((item) => !item);
                const activeSlot =
                  targetSlotIndex !== null
                    ? targetSlotIndex
                    : nextEmptyIdx !== -1
                      ? nextEmptyIdx
                      : Math.min(filledCountForMe, maxSlotsForMe - 1);
                const canShowPrompt =
                  showPosePrompts &&
                  !cameraError &&
                  (filledCountForMe < maxSlotsForMe || targetSlotIndex !== null);
                if (!canShowPrompt) return null;
                const activeDeck = POSE_PROMPT_DECKS[poseDeckIndex % POSE_PROMPT_DECKS.length];
                const promptText = activeDeck[activeSlot % activeDeck.length];
                return (
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-black/70 backdrop-blur-xs text-white text-[10px] sm:text-[11px] font-medium whitespace-nowrap max-w-[94%] border border-white/15">
                    <span className="text-[#ffe169] font-semibold shrink-0">
                      Pose #{activeSlot + 1}:
                    </span>
                    <span className="truncate">{promptText}</span>
                    <button
                      type="button"
                      onClick={() => setPoseDeckIndex((idx) => (idx + 1) % POSE_PROMPT_DECKS.length)}
                      title="Acak ide pose"
                      className="ml-0.5 text-zinc-300 hover:text-[#ffe169] shrink-0"
                    >
                      <Shuffle className="w-3 h-3" />
                    </button>
                  </div>
                );
              })()}

              {/* Countdown Overlay */}
              {countdown !== null && (
                <div className="absolute inset-0 z-30 bg-black/40 backdrop-blur-[2px] flex flex-col items-center justify-center gap-1.5 sm:gap-2 pointer-events-none">
                  <span className="text-6xl sm:text-8xl font-extrabold text-[#ffe169] font-mono tabular-nums drop-shadow-md">
                    {countdown}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-white/85 bg-black/45 px-2.5 py-0.5 rounded-full">
                    Merekam Live Clip
                  </span>
                </div>
              )}

              {/* Local Webcam or Fallback */}
              <div className="relative w-full h-full overflow-hidden">
                {!cameraError ? (
                  <>
                    <Webcam
                      key={facingMode}
                      audio={false}
                      ref={webcamRef}
                      mirrored={isCameraMirrored}
                      screenshotFormat="image/jpeg"
                      screenshotQuality={0.92}
                      videoConstraints={{ facingMode, width: 1280, height: 960 }}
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
                    <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                      {facingMode === 'environment' && (
                        <button
                          type="button"
                          onClick={handleToggleFacingMode}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-zinc-800 border border-zinc-600 text-white text-xs font-semibold rounded-lg hover:bg-zinc-700"
                        >
                          <SwitchCamera className="w-4 h-4" />
                          Kembali ke Kamera Depan
                        </button>
                      )}
                      <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#ffe169] text-zinc-900 text-xs font-semibold rounded-lg cursor-pointer hover:brightness-95">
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
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 pt-1">
              <div className="flex items-center justify-between sm:justify-start gap-2">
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
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:opacity-45 text-white text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0"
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

            {/* Mobile Quick Jump to Strip & Edit once photos exist */}
            {hasAnyPhoto && !isCapturing && (
              <button
                type="button"
                onClick={() => {
                  setMobileTab('edit');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="lg:hidden w-full py-2.5 px-4 rounded-xl bg-[#ffe169] border border-zinc-900 text-zinc-900 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {filledCountForMe >= maxSlotsForMe
                  ? 'Semua Foto Siap! Hias & Download Strip →'
                  : `Lihat & Hias Strip (${filledCountForMe}/${maxSlotsForMe}) →`}
              </button>
            )}
          </div>

          {/* Filter Strip Card */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-3.5 sm:p-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-zinc-800">
                Filter &amp; Tone Kamera
              </span>
              <span className="text-xs text-zinc-500">
                <span className="font-semibold text-zinc-800">{selectedFilter.name}</span>
                {selectedFilter.tagline ? ` · ${selectedFilter.tagline}` : ''}
              </span>
            </div>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1">
              {FILTER_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    filterCategory === cat
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex overflow-x-auto snap-x no-scrollbar gap-2 pb-1 sm:grid sm:grid-cols-5 md:grid-cols-6 sm:max-h-[220px] sm:overflow-y-auto sm:pr-1 sm:pb-0">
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
                    className={`relative min-w-[82px] shrink-0 snap-start sm:min-w-0 flex flex-col items-center gap-1.5 p-2 rounded-xl border text-center transition-all ${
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
        <div
          className={`${
            mobileTab === 'edit' ? 'flex' : 'hidden lg:flex'
          } lg:col-span-5 flex-col gap-4 sm:gap-5`}
        >
          {/* Inspector Panel (Below Preview on Mobile, Above Preview on Desktop) */}
          <div className="order-2 lg:order-1 bg-white border border-zinc-200 rounded-2xl p-3.5 sm:p-5 flex flex-col gap-4">
            <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-xl border border-zinc-200">
              <button
                type="button"
                onClick={() => setInspectorTab('frame')}
                className={`flex-1 flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                  inspectorTab === 'frame'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" />
                Bingkai
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab('sticker')}
                className={`flex-1 flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                  inspectorTab === 'sticker'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                Stiker{stickers.length > 0 ? ` (${stickers.length})` : ''}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedStickerId(null);
                  setInspectorTab('doodle');
                }}
                className={`flex-1 flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                  inspectorTab === 'doodle'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Pencil className="w-3.5 h-3.5 shrink-0" />
                Coret{doodleStrokes.length > 0 ? ` (${doodleStrokes.length})` : ''}
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab('text')}
                className={`flex-1 flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                  inspectorTab === 'text'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Type className="w-3.5 h-3.5 shrink-0" />
                Teks
              </button>
            </div>

            {/* TAB 1: FRAME & STYLE */}
            {inspectorTab === 'frame' && (
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1">
                  {FRAME_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFrameCategory(cat)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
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
                        onClick={() => {
                          onSelectFrame(frame);
                          if (
                            frame.recommendedLayoutId &&
                            studioMode === 'solo' &&
                            !hasAnyPhoto
                          ) {
                            const rec = GRID_LAYOUTS.find(
                              (g) => g.id === frame.recommendedLayoutId
                            );
                            if (rec) onSelectLayout(rec);
                          }
                        }}
                        title={`${frame.name} (${frame.category})`}
                        className={`relative flex flex-col items-center gap-1.5 p-1.5 rounded-xl border transition-all ${
                          active
                            ? 'border-zinc-900 bg-zinc-100'
                            : 'border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        {frame.category === 'Spesial' ? (
                          <span
                            className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500"
                            title="Bingkai Spesial"
                          />
                        ) : frame.interactiveType ? (
                          <span
                            className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#e11d48]"
                            title="Bingkai interaktif"
                          />
                        ) : null}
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

                {/* Contextual Controls for Interactive & Special Frames */}
                {selectedFrame.interactiveType && (
                  <InteractiveFrameControls
                    frame={selectedFrame}
                    meta={frameMeta}
                    onUpdateMeta={handleUpdateFrameMeta}
                    selectedLayout={selectedLayout}
                    onSelectRecommendedLayout={(layoutId) => {
                      const rec = GRID_LAYOUTS.find((g) => g.id === layoutId);
                      if (rec) onSelectLayout(rec);
                    }}
                    onOpenDoodleTab={() => {
                      setSelectedStickerId(null);
                      setInspectorTab('doodle');
                    }}
                  />
                )}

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
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1">
                  {STICKER_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setStickerCategory(cat)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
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

            {/* TAB 3: FREEHAND DOODLE PEN */}
            {inspectorTab === 'doodle' && (
              <div className="flex flex-col gap-3.5">
                <div className="bg-[#faf9f6] border border-zinc-200 rounded-xl p-3 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-900">Warna Spidol</span>
                    <div className="flex items-center gap-1.5">
                      {DOODLE_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          title={c.name}
                          onClick={() => setDoodleColor(c.hex)}
                          style={{ backgroundColor: c.hex }}
                          className={`w-6 h-6 rounded-full border transition-transform ${
                            doodleColor === c.hex
                              ? 'border-zinc-900 ring-2 ring-zinc-900 ring-offset-1 scale-105'
                              : 'border-zinc-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-900">Ketebalan</span>
                    <div className="flex items-center gap-1.5">
                      {[
                        { label: 'Tipis', value: 2 },
                        { label: 'Sedang', value: 3.5 },
                        { label: 'Tebal', value: 6 },
                      ].map((w) => (
                        <button
                          key={w.label}
                          type="button"
                          onClick={() => setDoodleWidth(w.value)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                            doodleWidth === w.value
                              ? 'bg-zinc-900 text-white border-zinc-900'
                              : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                          }`}
                        >
                          {w.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={doodleStrokes.length === 0}
                    onClick={() => setDoodleStrokes((prev) => prev.slice(0, -1))}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-zinc-200 bg-white hover:border-zinc-400 disabled:opacity-45 text-xs font-semibold text-zinc-800"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    Undo Coretan
                  </button>
                  <button
                    type="button"
                    disabled={doodleStrokes.length === 0}
                    onClick={() => setDoodleStrokes([])}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-50 disabled:opacity-45 text-xs font-semibold text-rose-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus Semua
                  </button>
                </div>

                <p className="text-xs text-zinc-500 leading-relaxed">
                  Coret langsung di atas strip foto pakai jari atau mouse — cocok buat gambar hati, tanda tangan, atau panah ala bilik foto viral.
                </p>
              </div>
            )}

            {/* TAB 4: CUSTOM CAPTION & TEXT STICKER */}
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

          {/* LIVE PHOTO STRIP CANVAS PREVIEW (First on Mobile, Second on Desktop) */}
          <div className="order-1 lg:order-2 bg-[#f1efe9] border border-zinc-200 rounded-2xl p-3 sm:p-6 flex flex-col items-center gap-4">
            {hasAnyLiveClip && (
              <div className="w-full max-w-[356px] flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-zinc-600">
                  <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
                  LIVE PHOTO READY
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLivePreviewFrame(0);
                    setIsLivePreviewPlaying((prev) => !prev);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                    isLivePreviewPlaying
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-800 border-zinc-300 hover:border-zinc-900'
                  }`}
                >
                  {isLivePreviewPlaying ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      Berhenti
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      Putar Live
                    </>
                  )}
                </button>
              </div>
            )}

            <PhotoStripCanvas
              stripRef={stripRef}
              layout={selectedLayout}
              frame={selectedFrame}
              filter={selectedFilter}
              photos={{ mine: myPhotos, friend: friendPhotos }}
              liveClips={{ mine: myLiveClips, friend: [] }}
              isLivePreviewPlaying={isLivePreviewPlaying}
              livePreviewFrame={livePreviewFrame}
              exportMode={exportMode}
              stickers={stickers}
              selectedStickerId={selectedStickerId}
              onSelectSticker={setSelectedStickerId}
              onUpdateSticker={handleUpdateSticker}
              frameMeta={frameMeta}
              onUpdateFrameMeta={handleUpdateFrameMeta}
              doodleStrokes={doodleStrokes}
              isDrawingMode={isDrawingMode}
              activeDoodleColor={doodleColor}
              activeDoodleWidth={doodleWidth}
              onAddDoodleStroke={handleAddDoodleStroke}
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
            <div className="w-full max-w-[356px] flex flex-col gap-2 pt-1">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadStrip}
                  disabled={!hasAnyPhoto || isExporting || isExportingGif || isExporting4R}
                  className="col-span-2 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:opacity-45 text-white text-sm font-semibold transition-all whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  {isExporting && !isExportingGif && !isExporting4R
                    ? 'Menyiapkan...'
                    : 'Download PNG'}
                </button>

                <button
                  type="button"
                  onClick={handleShareStrip}
                  disabled={!hasAnyPhoto || isExporting || isExportingGif || isExporting4R}
                  title="Bagikan langsung ke WhatsApp / IG / Media Sosial"
                  className="flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-[#ffe169] hover:brightness-95 disabled:opacity-45 border border-zinc-900 text-zinc-900 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{shareNotice ? 'Siap!' : 'Bagikan'}</span>
                </button>
              </div>

              {shareNotice && (
                <div className="text-center text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg py-1 px-2">
                  {shareNotice}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadGif}
                  disabled={!hasAnyLiveClip || isExporting || isExportingGif || isExporting4R}
                  title={
                    hasAnyLiveClip
                      ? 'Ekspor strip bergerak (.gif) dari rekaman live kamera'
                      : 'Ambil foto lewat kamera untuk mengaktifkan Live GIF'
                  }
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white hover:bg-zinc-50 disabled:opacity-45 border border-zinc-300 text-zinc-900 text-xs font-semibold transition-all whitespace-nowrap"
                >
                  <Film className="w-3.5 h-3.5" />
                  {isExportingGif ? 'Render GIF...' : 'Live GIF'}
                </button>

                <button
                  type="button"
                  onClick={handleDownload4RPrint}
                  disabled={!hasAnyPhoto || isExporting || isExportingGif || isExporting4R}
                  title="Unduh lembar cetak 4R isi 2 strip berdampingan"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white hover:bg-zinc-50 disabled:opacity-45 border border-zinc-300 text-zinc-900 text-xs font-semibold transition-all whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  {isExporting4R ? 'Menyiapkan 4R...' : 'Cetak 4R (2 Strip)'}
                </button>
              </div>

              <button
                type="button"
                onClick={handleSaveStripToGallery}
                disabled={!hasAnyPhoto || isExporting || isExportingGif || isExporting4R}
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
