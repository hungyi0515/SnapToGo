
import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { LayoutConfig, Language, PhotoData, LayoutType } from '../types';
import { TRANSLATIONS } from '../constants';

interface Props {
  layout: LayoutConfig;
  lang: Language;
  onComplete: (photos: PhotoData[]) => void;
  onBack: () => void;
}

export const Booth: React.FC<Props> = ({ layout, lang, onComplete, onBack }) => {
  const t = TRANSLATIONS[lang];
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gifCanvasRef = useRef<HTMLCanvasElement>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [photos, setPhotos] = useState<PhotoData[]>([]);
  const [timer, setTimer] = useState<number>(0);
  const [isCountingDown, setIsCountingDown] = useState(false);
  const [selectedTimerOption, setSelectedTimerOption] = useState(3);
  const [flash, setFlash] = useState(false);
  const [cameraFacingMode, setCameraFacingMode] =
    useState<'user' | 'environment'>('user');
  const [permissionError, setPermissionError] = useState(false);

  // Zoom Control States
  const [zoomValue, setZoomValue] = useState<number>(1);
  const [zoomCaps, setZoomCaps] = useState<{ min: number; max: number } | null>(null);

  const [viewport, setViewport] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  const currentShotFrames = useRef<string[]>([]);

  const getAspectRatio = () => {
    switch (layout.type) {
      case LayoutType.STRIP_1X3: return 78 / 71;
      case LayoutType.STRIP_1X4: 
      case LayoutType.STRIP_1X4_SIDE: return 104 / 69;
      case LayoutType.GRID_2X2: return 3 / 4;
      default: return 1;
    }
  };
  const aspectRatio = getAspectRatio();

  useEffect(() => {
    const updateViewport = () => {
      if (typeof window === 'undefined') return;
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', updateViewport);
    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
    };
  }, []);

  const previewBoxStyle: React.CSSProperties = useMemo(() => {
    if (!viewport.width || !viewport.height) return { width: '100%', maxWidth: '600px' };
    const maxWidth = viewport.width * 0.9;
    const maxHeight = viewport.height * 0.6; 
    let width = maxWidth;
    let height = width / aspectRatio;
    if (height > maxHeight) {
      height = maxHeight;
      width = height * aspectRatio;
    }
    return { width: `${width}px`, height: `${height}px` };
  }, [viewport, aspectRatio]);

  const stopCurrentStream = () => {
    const srcObj = videoRef.current?.srcObject;
    if (srcObj instanceof MediaStream) {
      srcObj.getTracks().forEach((track) => track.stop());
    }
  };

  const applyZoom = useCallback(async (value: number) => {
    const currentStream = stream || (videoRef.current?.srcObject as MediaStream);
    if (!currentStream) return;
    
    const track = currentStream.getVideoTracks()[0];
    if (track && typeof track.applyConstraints === 'function') {
      try {
        await track.applyConstraints({
          advanced: [{ zoom: value }] as any
        });
        setZoomValue(value);
      } catch (err) {
        console.warn('Failed to apply zoom:', err);
      }
    }
  }, [stream]);

  const toggleZoom = () => {
    if (!zoomCaps) return;
    // Only toggle if we have a wide mode (min < 1.0)
    // Switches between min (Ultra-wide) and 1.0 (Standard)
    if (zoomCaps.min < 1.0) {
      const targetZoom = zoomValue === zoomCaps.min ? 1.0 : zoomCaps.min;
      applyZoom(targetZoom);
    }
  };

  const startCamera = useCallback(async () => {
    try {
      stopCurrentStream();

      const newStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: cameraFacingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }

      const track = newStream.getVideoTracks()[0];
      if (track && typeof track.getCapabilities === 'function') {
        const capabilities = track.getCapabilities() as any;
        if (capabilities.zoom) {
          const minZoom = capabilities.zoom.min;
          const maxZoom = capabilities.zoom.max;
          
          setZoomCaps({
            min: minZoom,
            max: maxZoom,
          });

          // Always default to the widest possible angle (min)
          setZoomValue(minZoom);
          try {
            await track.applyConstraints({
              advanced: [{ zoom: minZoom }] as any
            });
          } catch(e) {
            console.warn("Initial zoom constraint failed", e);
          }
        } else {
          setZoomCaps(null);
        }
      } else {
        setZoomCaps(null);
      }

      setStream(newStream);
      setPermissionError(false);
    } catch (err) {
      console.error('Camera error:', err);
      setPermissionError(true);
    }
  }, [cameraFacingMode]);

  useEffect(() => {
    startCamera();
    return () => {
      stopCurrentStream();
      setStream(null);
    };
  }, [startCamera]);

  const getFrame = (width?: number, height?: number, quality = 0.95): string | null => {
    if (!videoRef.current) return null;
    const video = videoRef.current;
    const cvs = width ? gifCanvasRef.current : canvasRef.current;
    if (!cvs) return null;

    const videoAspect = video.videoWidth / video.videoHeight;
    const targetAspect = aspectRatio;

    let drawWidth, drawHeight, startX, startY;

    if (videoAspect > targetAspect) {
      drawHeight = video.videoHeight;
      drawWidth = drawHeight * targetAspect;
      startY = 0;
      startX = (video.videoWidth - drawWidth) / 2;
    } else {
      drawWidth = video.videoWidth;
      drawHeight = drawWidth / targetAspect;
      startX = 0;
      startY = (video.videoHeight - drawHeight) / 2;
    }

    if (width && height) {
      cvs.width = width;
      cvs.height = height;
    } else {
      cvs.width = drawWidth;
      cvs.height = drawHeight;
    }

    const ctx = cvs.getContext('2d');
    if (!ctx) return null;

    ctx.save();
    if (cameraFacingMode === 'user') {
      ctx.translate(cvs.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, startX, startY, drawWidth, drawHeight, 0, 0, cvs.width, cvs.height);
    ctx.restore();

    return cvs.toDataURL('image/jpeg', quality);
  };

  const capture = useCallback(() => {
    const dataUrl = getFrame();
    if (dataUrl) {
      const newPhoto: PhotoData = {
        id: Date.now().toString(),
        dataUrl,
        gifFrames: [...currentShotFrames.current, dataUrl],
      };
      setFlash(true);
      setTimeout(() => setFlash(false), 500);
      setPhotos((prev) => [...prev, newPhoto]);
      currentShotFrames.current = [];
    }
  }, [cameraFacingMode, aspectRatio]);

  useEffect(() => {
    let interval: number | undefined;
    if (isCountingDown) {
      interval = window.setInterval(() => {
        const frame = getFrame(320, 320 / aspectRatio, 0.6);
        if (frame) {
          currentShotFrames.current.push(frame);
          if (currentShotFrames.current.length > 30) currentShotFrames.current.shift();
        }
      }, 200);
    }
    return () => { if (interval) window.clearInterval(interval); };
  }, [isCountingDown, aspectRatio, cameraFacingMode]);

  useEffect(() => {
    if (isCountingDown && timer > 0) {
      const timeout = setTimeout(() => setTimer((t) => t - 1), 1000);
      return () => clearTimeout(timeout);
    } else if (isCountingDown && timer === 0) {
      capture();
      setIsCountingDown(false);
    }
  }, [isCountingDown, timer, capture]);

  useEffect(() => {
    if (photos.length > 0 && photos.length < layout.shots && !isCountingDown) {
      const delay = setTimeout(() => {
        setTimer(selectedTimerOption);
        setIsCountingDown(true);
        currentShotFrames.current = [];
      }, 2000);
      return () => clearTimeout(delay);
    }
  }, [photos.length, layout.shots, isCountingDown, selectedTimerOption]);

  const handleStart = () => {
    setTimer(selectedTimerOption);
    setIsCountingDown(true);
    currentShotFrames.current = [];
  };

  const handleReshootAll = () => {
    setPhotos([]);
    currentShotFrames.current = [];
  };

  if (permissionError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <div className="p-4 text-center">
          <p className="mb-2 font-bold">Camera not accessible</p>
          <p className="text-sm opacity-80">{t.camPerm}</p>
        </div>
      </div>
    );
  }

  // Only show the zoom button if the hardware actually supports going WIDER than 1.0
  const canShowZoomToggle = zoomCaps && zoomCaps.min < 1.0;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col overflow-hidden">
      {flash && <div className="flash-overlay" />}

      {/* Top Bar */}
      <div className="w-full p-4 flex items-center justify-between z-10">
        <button onClick={onBack} className="bg-white/10 px-4 py-2 rounded-full text-sm font-medium backdrop-blur-md">
          {t.back}
        </button>

        <div className="flex space-x-2 bg-white/10 rounded-full p-1 backdrop-blur-md">
          {[3, 5, 10].map((s) => (
            <button
              key={s}
              onClick={() => !isCountingDown && photos.length === 0 && setSelectedTimerOption(s)}
              className={`w-9 h-9 rounded-full text-xs font-bold transition-all ${selectedTimerOption === s ? 'bg-white text-black scale-105' : 'text-white/60'}`}
              disabled={isCountingDown || photos.length > 0}
            >
              {s}s
            </button>
          ))}
        </div>

        <button
          onClick={() => setCameraFacingMode((p) => (p === 'user' ? 'environment' : 'user'))}
          className="bg-white/10 p-2 rounded-full text-sm backdrop-blur-md"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      {/* Preview Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 relative">
        <div
          className="relative overflow-hidden border-2 border-white/40 rounded-sm bg-gray-900 shadow-2xl"
          style={previewBoxStyle}
        >
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${cameraFacingMode === 'user' ? '-scale-x-100' : ''}`}
          />
          <div className="pointer-events-none absolute inset-0 opacity-20">
            <div className="absolute inset-y-0 left-1/3 w-px bg-white" />
            <div className="absolute inset-y-0 left-2/3 w-px bg-white" />
            <div className="absolute inset-x-0 top-1/3 h-px bg-white" />
            <div className="absolute inset-x-0 top-2/3 h-px bg-white" />
          </div>
          {isCountingDown && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-8xl md:text-9xl font-black text-white animate-pulse drop-shadow-2xl">
                {timer === 0 ? t.smile : timer}
              </div>
            </div>
          )}
          
          {/* Floating Zoom Button - Only show if Wide Angle is supported */}
          {canShowZoomToggle && (
            <button
              onClick={toggleZoom}
              className="absolute bottom-4 right-4 bg-black/40 backdrop-blur-md border border-white/20 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-xs shadow-lg active:scale-90 transition-transform z-20"
            >
              {zoomValue <= zoomCaps!.min ? '1.0x' : '0.5x'}
            </button>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />
        <canvas ref={gifCanvasRef} className="hidden" />
      </div>

      {/* Bottom Controls */}
      <div className="w-full bg-black/80 backdrop-blur-lg p-6 pb-safe-extra flex flex-col space-y-6">
        <div className="flex justify-center items-center space-x-3 overflow-x-auto py-1">
          {Array.from({ length: layout.shots }).map((_, i) => (
            <div
              key={i}
              className={`relative w-14 h-14 bg-white/5 rounded-lg border transition-all ${photos[i] ? 'border-indigo-500 scale-105 shadow-lg shadow-indigo-500/20' : 'border-white/10'}`}
            >
              {photos[i] ? (
                <img src={photos[i].dataUrl} className="w-full h-full object-cover rounded-lg" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-white/20">
                  {i + 1}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-center items-center h-24">
          {photos.length === 0 && (
            <button
              onClick={handleStart}
              className="w-20 h-20 rounded-full bg-white p-1 shadow-[0_0_0_4px_rgba(255,255,255,0.2)] active:scale-90 transition-transform"
            >
              <div className="w-full h-full rounded-full border-2 border-black bg-white" />
            </button>
          )}

          {photos.length > 0 && photos.length < layout.shots && !isCountingDown && (
            <div className="flex flex-col items-center space-y-2">
              <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-bold tracking-widest text-indigo-400 uppercase">{t.wait}</span>
            </div>
          )}

          {photos.length === layout.shots && (
            <div className="flex space-x-4 w-full max-w-sm">
              <button
                onClick={handleReshootAll}
                className="flex-1 py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-bold text-sm transition-colors border border-white/10"
              >
                {t.reshootAll}
              </button>
              <button
                onClick={() => onComplete(photos)}
                className="flex-[1.5] py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-sm shadow-xl shadow-indigo-600/30 transition-all active:scale-95"
              >
                {t.next}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
