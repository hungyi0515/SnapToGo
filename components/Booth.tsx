import React, { useState, useRef, useEffect, useCallback } from 'react';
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
  const [cameraFacingMode, setCameraFacingMode] = useState<'user' | 'environment'>('user');
  const [permissionError, setPermissionError] = useState(false);

  const currentShotFrames = useRef<string[]>([]);

  // Precise Aspect Ratio Calculation
  // These must match the math in canvasUtils.ts EXACTLY to be WYSIWYG
  const getAspectRatio = () => {
    switch(layout.type) {
        case LayoutType.STRIP_1X3: 
            // Width: 600 - 80 = 520
            // Height: (1800 - 120 - 100 - 160) / 3 = 1420 / 3 ≈ 473.333
            return 520 / 473.3333; // ~1.098
        case LayoutType.STRIP_1X4: 
            // Width: 520
            // Height: (1800 - 120 - 100 - 200) / 4 = 1380 / 4 = 345
            return 520 / 345; // ~1.507
        case LayoutType.GRID_2X2: 
            // Width: (1200 - 150) / 2 = 525
            // Height: (1800 - 150 - 200 - 50) / 2 = 700
            return 525 / 700; // 0.75
        default: 
            return 1;
    }
  };
  const aspectRatio = getAspectRatio();

  // Start Camera
  const startCamera = useCallback(async () => {
    try {
      if (stream) stream.getTracks().forEach(track => track.stop());
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: cameraFacingMode, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false
      });
      setStream(newStream);
      if (videoRef.current) videoRef.current.srcObject = newStream;
      setPermissionError(false);
    } catch (err) {
      console.error("Camera error:", err);
      setPermissionError(true);
    }
  }, [cameraFacingMode]);

  useEffect(() => {
    startCamera();
    return () => { if (stream) stream.getTracks().forEach(track => track.stop()); };
  }, [cameraFacingMode]);

  // Get Frame - Raw Capture
  const getFrame = (width?: number, height?: number, quality = 0.95): string | null => {
      if (!videoRef.current) return null;
      const video = videoRef.current;
      const cvs = width ? gifCanvasRef.current : canvasRef.current;
      if (!cvs) return null;

      const videoAspect = video.videoWidth / video.videoHeight;
      const targetAspect = aspectRatio;
      let drawWidth, drawHeight, startX, startY;

      // Crop Logic: Center Crop to match Aspect Ratio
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

      // No filter applied here. We want raw image.
      ctx.drawImage(video, startX, startY, drawWidth, drawHeight, 0, 0, cvs.width, cvs.height);
      ctx.restore();

      return cvs.toDataURL('image/jpeg', quality);
  };

  const capture = useCallback(() => {
    const dataUrl = getFrame();
    if (dataUrl) {
        const newPhoto = { 
            id: Date.now().toString(), 
            dataUrl, 
            gifFrames: [...currentShotFrames.current, dataUrl]
        };
        setFlash(true);
        setTimeout(() => setFlash(false), 500);
        setPhotos(prev => [...prev, newPhoto]);
        currentShotFrames.current = [];
    }
  }, [cameraFacingMode, aspectRatio]);

  // GIF Capture during countdown
  useEffect(() => {
      let interval: any;
      if (isCountingDown) {
          interval = setInterval(() => {
             const frame = getFrame(320, 320 / aspectRatio, 0.6);
             if (frame) {
                 currentShotFrames.current.push(frame);
                 if (currentShotFrames.current.length > 30) currentShotFrames.current.shift();
             }
          }, 200);
      }
      return () => clearInterval(interval);
  }, [isCountingDown, aspectRatio, cameraFacingMode]);

  useEffect(() => {
    if (isCountingDown && timer > 0) {
      const timeout = setTimeout(() => setTimer(t => t - 1), 1000);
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

  if (permissionError) return <div>Error: Camera not accessible</div>;

  return (
    <div className="relative flex flex-col h-full bg-black text-white overflow-hidden">
      {flash && <div className="flash-overlay" />}

      {/* Top Controls */}
      <div className="absolute top-0 left-0 w-full z-30 p-4 flex justify-between items-start pointer-events-auto">
        <button onClick={onBack} className="bg-black/40 backdrop-blur p-2 rounded-full text-white">Back</button>
        <div className="flex space-x-2 bg-black/40 backdrop-blur rounded-full p-1">
            {[3, 5, 10].map(s => (
                <button key={s} onClick={() => !isCountingDown && photos.length === 0 && setSelectedTimerOption(s)} className={`w-8 h-8 rounded-full text-xs font-bold ${selectedTimerOption === s ? 'bg-white text-black' : 'text-white'}`} disabled={isCountingDown || photos.length > 0}>{s}s</button>
            ))}
        </div>
        <button onClick={() => setCameraFacingMode(p => p === 'user' ? 'environment' : 'user')} className="bg-black/40 backdrop-blur p-2 rounded-full">Flip</button>
      </div>

      {/* Main Preview & Masking */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden bg-black">
         <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className={`absolute min-w-full min-h-full object-cover transform ${cameraFacingMode === 'user' ? '-scale-x-100' : ''}`} 
         />
         
         {/* STRICT FRAMING MASK: 
             Using a box shadow to create the frame.
             We maximize the width/height to fit the screen while keeping aspect ratio.
         */}
         <div className="relative z-20 pointer-events-none transition-all duration-300 shadow-[0_0_0_9999px_rgba(0,0,0,1)] border-2 border-white/80"
              style={{
                  aspectRatio: `${aspectRatio}`,
                  // Try to fill as much as possible, leaving a small margin
                  width: aspectRatio > 1 ? '95%' : 'auto',
                  height: aspectRatio <= 1 ? '85%' : 'auto',
                  maxWidth: '95vw',
                  maxHeight: '80vh'
              }}
         >
              {/* Grid Lines inside the capture area */}
              <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-30">
                  <div className="border-r border-white"></div><div className="border-r border-white"></div><div></div>
                  <div className="border-r border-white border-t border-white col-span-3 row-start-2"></div>
                  <div className="border-r border-white border-t border-white col-span-3 row-start-3"></div>
              </div>
         </div>

         {isCountingDown && (
             <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none">
                 <div className="text-9xl font-bold text-white animate-pulse drop-shadow-lg">{timer === 0 ? t.smile : timer}</div>
             </div>
         )}

         <canvas ref={canvasRef} className="hidden" />
         <canvas ref={gifCanvasRef} className="hidden" />
      </div>

      {/* Bottom Bar */}
      <div className="bg-black z-30 p-4 pb-safe flex flex-col space-y-4">
          <div className="flex justify-center items-center space-x-2 overflow-x-auto">
             {Array.from({ length: layout.shots }).map((_, i) => (
                 <div key={i} className="relative w-12 h-12 bg-gray-800 rounded border border-gray-600 flex-shrink-0 overflow-hidden">
                     {photos[i] && <img src={photos[i].dataUrl} className="w-full h-full object-cover" />}
                     {!photos[i] && <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">{i+1}</div>}
                 </div>
             ))}
          </div>

          <div className="flex justify-center space-x-4 min-h-[60px] items-center">
             {photos.length === 0 && (
                 <button onClick={handleStart} className="w-20 h-20 rounded-full bg-red-600 border-4 border-white shadow-lg hover:bg-red-700"></button>
             )}
             {photos.length > 0 && photos.length < layout.shots && !isCountingDown && <div className="text-white animate-pulse">{t.wait}</div>}
             {photos.length === layout.shots && (
                 <div className="flex space-x-3 w-full max-w-md">
                     <button onClick={handleReshootAll} className="flex-1 py-3 bg-gray-800 rounded-xl font-bold text-sm text-white">{t.reshootAll}</button>
                     <button onClick={() => onComplete(photos)} className="flex-[2] py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm">{t.next}</button>
                 </div>
             )}
          </div>
      </div>
    </div>
  );
};