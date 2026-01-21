
import React, { useState, useEffect } from 'react';
import { LayoutConfig, Language, PhotoData, UserSettings, FilterType, LayoutType } from '../types';
import { TRANSLATIONS, COLORS, PATTERNS, FILTER_OPTIONS, OVERLAY_MAP } from '../constants';
import { composeImage } from '../services/canvasUtils';
import { AdSlot } from './Ads';
import { trackEvent } from '../services/analytics';

interface Props {
  photos: PhotoData[];
  layout: LayoutConfig;
  lang: Language;
  onBack: () => void;
}

export const Editor: React.FC<Props> = ({ photos: initialPhotos, layout, lang, onBack }) => {
  const t = TRANSLATIONS[lang];
  
  const [photos, setPhotos] = useState<PhotoData[]>(initialPhotos);
  const [settings, setSettings] = useState<UserSettings>({
    layout: layout.type,
    timerSeconds: 3,
    filter: FilterType.NORMAL,
    borderColor: '#FFFFFF',
    bgPattern: 'none',
    showDate: true,
    hasWhiteBorder: true
  });

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  // Filter patterns based on the current layout
  const availablePatterns = PATTERNS.filter(p => !p.layout || p.layout === layout.type);

  useEffect(() => {
    const generate = async () => {
      setIsGenerating(true);
      try {
        const url = await composeImage({
          photos,
          layout: layout.type,
          filter: settings.filter,
          bgColor: settings.borderColor,
          bgPattern: settings.bgPattern,
          showDate: settings.showDate,
          hasWhiteBorder: settings.hasWhiteBorder
        });
        setPreviewUrl(url);
      } catch (e) { console.error(e); } finally { setIsGenerating(false); }
    };
    
    const timer = setTimeout(generate, 50);
    return () => clearTimeout(timer);
  }, [photos, layout.type, settings]);

  const handleDownload = async (isPrint: boolean) => {
      trackEvent('download_image', { type: isPrint ? 'print_4x6' : 'digital', layout: layout.type });
      
      if (!previewUrl) return;
      let url = previewUrl;
      if (isPrint) {
           url = await composeImage({
              photos,
              layout: layout.type,
              filter: settings.filter,
              bgColor: settings.borderColor,
              bgPattern: settings.bgPattern,
              showDate: settings.showDate,
              hasWhiteBorder: settings.hasWhiteBorder,
              isPrintVersion: true
            });
      }
      const link = document.createElement('a');
      link.download = `SimpleSnap_${Date.now()}${isPrint ? '_PRINT' : ''}.jpg`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const handleGIF = async () => {
      trackEvent('download_gif');
      // @ts-ignore
      if (typeof gifshot === 'undefined') return;
      setIsGenerating(true);
      let gifImages: string[] = [];
      photos.forEach(p => {
          if (p.gifFrames && p.gifFrames.length > 0) gifImages.push(...p.gifFrames);
          else for(let i=0; i<5; i++) gifImages.push(p.dataUrl);
      });
      
      // @ts-ignore
      gifshot.createGIF({ images: gifImages, interval: 0.2, gifWidth: 320, gifHeight: 320, numFrames: gifImages.length }, function(obj: any) {
          if(!obj.error) {
              const link = document.createElement('a');
              link.download = `SimpleSnap_${Date.now()}.gif`;
              link.href = obj.image;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
          }
          setIsGenerating(false);
      });
  };

  const handlePhotoTap = (index: number) => {
      if (selectedPhotoIndex === null) {
          setSelectedPhotoIndex(index);
      } else if (selectedPhotoIndex === index) {
          setSelectedPhotoIndex(null);
      } else {
          const newPhotos = [...photos];
          const temp = newPhotos[selectedPhotoIndex];
          newPhotos[selectedPhotoIndex] = newPhotos[index];
          newPhotos[index] = temp;
          setPhotos(newPhotos);
          setSelectedPhotoIndex(null);
          trackEvent('reorder_photos_swap');
      }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-hidden">
      <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between shrink-0 z-10">
        <button onClick={onBack} className="text-gray-500 hover:text-gray-900"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg></button>
        <h2 className="font-bold text-lg">{t.save}</h2>
        <div className="w-6" />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-24">
         <div className="flex flex-col items-center bg-gray-200 rounded-xl p-4 min-h-[300px] shadow-inner">
             {previewUrl ? <img src={previewUrl} alt="Preview" className={`shadow-xl object-contain transition-opacity duration-200 ${isGenerating ? 'opacity-50' : 'opacity-100'}`} style={{ maxHeight: '400px' }} /> : <div className="text-gray-400 h-64">{t.processing}</div>}
             <p className="mt-2 text-xs text-gray-500 font-medium bg-white/50 px-3 py-1 rounded-full">{t.dragHint}</p>
         </div>

         <div className="bg-white rounded-xl p-4 shadow-sm space-y-6">
             
             <div>
                 <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">Order</h3>
                 <div className="flex space-x-3 overflow-x-auto pb-2">
                     {photos.map((photo, index) => {
                         const isSelected = selectedPhotoIndex === index;
                         return (
                             <button 
                                key={photo.id} 
                                onClick={() => handlePhotoTap(index)}
                                className={`relative w-16 h-16 rounded overflow-hidden transition-all duration-200 transform
                                    ${isSelected ? 'ring-4 ring-indigo-500 scale-105 z-10' : 'ring-1 ring-gray-200 hover:ring-indigo-300'}
                                `}
                             >
                                 <img src={photo.dataUrl} className="w-full h-full object-cover pointer-events-none" />
                                 <div className="absolute bottom-0 right-0 bg-black/50 text-white text-[10px] px-1 font-bold">{index + 1}</div>
                                 {isSelected && <div className="absolute inset-0 bg-indigo-500/20 pointer-events-none" />}
                             </button>
                         );
                     })}
                 </div>
             </div>

             <div>
                 <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">{t.filters}</h3>
                 <div className="flex space-x-3 overflow-x-auto pb-2">
                     {FILTER_OPTIONS.map(f => (
                         <button 
                            key={f.name} 
                            onClick={() => {
                                setSettings(s => ({...s, filter: f.value}));
                                trackEvent('select_filter', { filter: f.name });
                            }}
                            className={`flex flex-col items-center flex-shrink-0 space-y-2 group`}
                         >
                             <div className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${settings.filter === f.value ? 'border-indigo-500 ring-2 ring-indigo-200' : 'border-transparent'}`}>
                                 <img src={photos[0].dataUrl} className="w-full h-full object-cover" style={{ filter: f.value }} alt={f.name} />
                             </div>
                             <span className={`text-xs font-medium ${settings.filter === f.value ? 'text-indigo-600' : 'text-gray-500'}`}>{f.name}</span>
                         </button>
                     ))}
                 </div>
             </div>

             <div>
                 <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">{t.color}</h3>
                 <div className="flex space-x-3 overflow-x-auto p-2">
                     {COLORS.map(c => (
                         <button
                            key={c}
                            onClick={() => {
                                setSettings(s => ({...s, borderColor: c}));
                                trackEvent('select_color', { color: c });
                            }}
                            className={`w-10 h-10 rounded-full border-2 shadow-sm flex-shrink-0 transition-transform ${settings.borderColor === c ? 'scale-125 border-indigo-500 ring-2 ring-offset-1 ring-indigo-300' : 'border-gray-200'}`}
                            style={{ backgroundColor: c }}
                         />
                     ))}
                 </div>
             </div>

             <div>
                 <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">{t.pattern}</h3>
                 <div className="grid grid-cols-4 gap-2">
                     {availablePatterns.map(p => (
                         <button
                            key={p.name}
                            onClick={() => {
                                setSettings(s => ({...s, bgPattern: p.value}));
                                trackEvent('select_pattern', { pattern: p.name });
                            }}
                            className={`h-10 rounded-lg text-[10px] font-bold border-2 overflow-hidden transition-all ${settings.bgPattern === p.value ? 'border-indigo-500 ring-1 ring-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600'}`}
                         >
                             {p.name}
                         </button>
                     ))}
                 </div>
             </div>

             <div className="grid grid-cols-2 gap-4 pt-2">
                 <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                     <span className="text-sm font-medium text-gray-700">{t.date}</span>
                     <button onClick={() => setSettings(s => ({...s, showDate: !s.showDate}))} className={`w-12 h-6 rounded-full transition-colors relative ${settings.showDate ? 'bg-indigo-500' : 'bg-gray-300'}`}>
                         <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.showDate ? 'translate-x-6' : ''}`} />
                     </button>
                 </div>
                 
                 <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                     <span className="text-sm font-medium text-gray-700">{t.whiteBorder}</span>
                     <button onClick={() => setSettings(s => ({...s, hasWhiteBorder: !s.hasWhiteBorder}))} className={`w-12 h-6 rounded-full transition-colors relative ${settings.hasWhiteBorder ? 'bg-indigo-500' : 'bg-gray-300'}`}>
                         <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.hasWhiteBorder ? 'translate-x-6' : ''}`} />
                     </button>
                 </div>
             </div>

         </div>
         <AdSlot label="Sponsored Content" />
         <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
             <button onClick={() => handleDownload(false)} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg flex items-center justify-center space-x-2 hover:bg-indigo-700">
                <span>{t.downloadImg}</span>
             </button>
             <button onClick={() => handleDownload(true)} className="w-full py-3 bg-gray-800 text-white rounded-xl font-bold shadow-lg flex items-center justify-center space-x-2 hover:bg-gray-900">
                <span>{t.downloadPrint}</span>
             </button>
             <button onClick={handleGIF} className="w-full py-3 bg-pink-500 text-white rounded-xl font-bold shadow-lg flex items-center justify-center space-x-2 hover:bg-pink-600 col-span-1 md:col-span-2">
                <span>GIF</span> <span>{t.downloadGif}</span>
             </button>
         </div>
      </div>
    </div>
  );
};
