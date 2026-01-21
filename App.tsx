
import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { AdSlot } from './components/Ads';
import { Booth } from './components/Booth';
import { Editor } from './components/Editor';
import { AppStep, Language, LayoutConfig, LayoutType, PhotoData } from './types';
import { TRANSLATIONS, LAYOUTS } from './constants';
import { trackEvent } from './services/analytics';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.HOME);
  const [lang, setLang] = useState<Language>(Language.EN);
  const [selectedLayout, setSelectedLayout] = useState<LayoutConfig>(LAYOUTS[0]);
  const [photos, setPhotos] = useState<PhotoData[]>([]);
  const t = TRANSLATIONS[lang];

  // Track step changes
  useEffect(() => {
      trackEvent('page_view', { page_path: step });
  }, [step]);

  const handleStart = () => {
    trackEvent('start_booth', { language: lang });
    setStep(AppStep.LAYOUT_SELECT);
  };

  const handleLayoutSelect = (layout: LayoutConfig) => {
    trackEvent('select_layout', { layout_type: layout.type });
    setSelectedLayout(layout);
    setPhotos([]); // Clear previous session
    setStep(AppStep.SHOOTING);
  };

  const handleShootingComplete = (capturedPhotos: PhotoData[]) => {
    trackEvent('capture_complete', { photo_count: capturedPhotos.length });
    setPhotos(capturedPhotos);
    setStep(AppStep.PROCESSING);
  };

  const handleDonate = () => {
      trackEvent('click_donate');
      window.open('https://www.paypal.com/', '_blank');
  };

  // Simple Info Pages
  const InfoPage = ({ title, desc }: { title: string, desc: string }) => (
    <div className="p-8 max-w-lg mx-auto pt-20 md:pt-8">
      <h2 className="text-2xl font-bold mb-4 text-indigo-900">{title}</h2>
      <p className="text-gray-600 mb-6">{desc}</p>
      
      {step === AppStep.CONTACT && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); trackEvent('submit_contact'); alert(t.sent); }}>
              <input type="text" placeholder="Name" className="w-full p-3 border rounded-lg" required />
              <input type="email" placeholder="Email" className="w-full p-3 border rounded-lg" required />
              <textarea placeholder="Message" className="w-full p-3 border rounded-lg h-32" required />
              <button className="w-full py-3 bg-indigo-600 text-white rounded-lg font-bold">{t.next}</button>
          </form>
      )}
      {step === AppStep.DONATE && (
          <div className="text-center">
             <button 
                onClick={handleDonate}
                className="px-8 py-4 bg-[#0070BA] text-white font-bold rounded-full shadow-lg hover:bg-[#003087] transition-colors"
             >
                 {t.donateBtn}
             </button>
             <p className="mt-4 text-xs text-gray-400">Secured by PayPal</p>
          </div>
      )}
      {step === AppStep.FAQ && (
          <div className="space-y-4">
              {[1,2,3].map(i => (
                  <div key={i} className="border rounded-lg p-4 bg-white shadow-sm">
                      <h3 className="font-bold text-gray-800 mb-2">Question {i}?</h3>
                      <p className="text-gray-500 text-sm">This is the answer to question {i}. It explains how the feature works.</p>
                  </div>
              ))}
          </div>
      )}
    </div>
  );

  const renderContent = () => {
    switch (step) {
      case AppStep.HOME:
        return (
          <div className="flex flex-col h-full items-center justify-center p-6 text-center animate-fade-in pb-24 md:pb-6">
            <div className="mb-8 p-4 bg-indigo-50 rounded-full animate-bounce">
                <svg className="w-16 h-16 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-gray-900 mb-4 tracking-tight">{t.title}</h1>
            <p className="text-gray-500 mb-12 text-lg max-w-md">{lang === Language.EN ? "Capture memories in style. Free, fast, and fun." : "快速、免費、有趣的線上拍貼機。"}</p>
            
            <button 
              onClick={handleStart}
              className="group relative px-8 py-4 bg-indigo-600 text-white text-xl font-bold rounded-full shadow-xl hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95 w-full max-w-xs"
            >
              {t.start}
              <span className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                  →
              </span>
            </button>

            <div className="mt-12 w-full max-w-md">
              <AdSlot className="h-32" />
            </div>
          </div>
        );

      case AppStep.LAYOUT_SELECT:
        return (
          <div className="p-6 h-full overflow-y-auto pb-32 md:pb-6">
            <div className="flex items-center mb-6 pt-4 md:pt-0">
                <button onClick={() => setStep(AppStep.HOME)} className="mr-4 text-gray-500"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7 7-7" /></svg></button>
                <h2 className="text-2xl font-bold text-gray-900">{t.selectLayout}</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {LAYOUTS.map((layout) => (
                <button
                  key={layout.type}
                  onClick={() => handleLayoutSelect(layout)}
                  className="group bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col items-center hover:shadow-md hover:border-indigo-300 transition-all text-left w-full"
                >
                  {/* Visual Representation of Layout */}
                  <div className={`bg-gray-100 mb-4 rounded-lg border p-2 flex flex-col gap-1 group-hover:bg-indigo-50 transition-colors shadow-inner
                      ${(layout.type === LayoutType.GRID_2X2 || layout.type === LayoutType.STRIP_1X4_SIDE) ? 'w-32 h-48' : 'w-16 h-48'}
                  `}>
                     {layout.type === LayoutType.GRID_2X2 ? (
                         <div className="grid grid-cols-2 gap-1 h-full">
                             <div className="bg-gray-300 rounded-sm"></div><div className="bg-gray-300 rounded-sm"></div>
                             <div className="bg-gray-300 rounded-sm"></div><div className="bg-gray-300 rounded-sm"></div>
                         </div>
                     ) : layout.type === LayoutType.STRIP_1X4_SIDE ? (
                         <div className="grid grid-cols-2 h-full">
                             <div className="flex flex-col gap-1 border-r border-gray-200 pr-1">
                                {Array.from({length: 4}).map((_, i) => (
                                    <div key={i} className="flex-1 bg-gray-300 rounded-sm"></div>
                                ))}
                             </div>
                             <div className="flex items-center justify-center">
                                <div className="text-[8px] text-gray-400 font-bold opacity-30 text-center">DESIGNER SPACE</div>
                             </div>
                         </div>
                     ) : (
                         // Strips
                         <div className="flex flex-col gap-1 h-full">
                             {Array.from({length: layout.shots}).map((_, i) => (
                                 <div key={i} className="flex-1 bg-gray-300 rounded-sm"></div>
                             ))}
                         </div>
                     )}
                  </div>
                  <h3 className="text-lg font-bold text-gray-800 text-center">{lang === Language.EN ? layout.nameEn : layout.nameZh}</h3>
                  <p className="text-xs text-gray-500 text-center mt-1">{lang === Language.EN ? layout.descriptionEn : layout.descriptionZh}</p>
                </button>
              ))}
            </div>
          </div>
        );

      case AppStep.SHOOTING:
        return (
            <Booth 
                layout={selectedLayout} 
                lang={lang} 
                onComplete={handleShootingComplete}
                onBack={() => setStep(AppStep.LAYOUT_SELECT)}
            />
        );

      case AppStep.PROCESSING:
        return (
            <Editor 
                photos={photos}
                layout={selectedLayout}
                lang={lang}
                onBack={() => setStep(AppStep.SHOOTING)}
            />
        );

      case AppStep.CONTACT:
        return <InfoPage title={t.contact} desc={t.contactDesc} />;
      case AppStep.DONATE:
        return <InfoPage title={t.support} desc={t.donateDesc} />;
      case AppStep.FAQ:
        return <InfoPage title={t.faq} desc={t.faqDesc} />;
      default:
        return null;
    }
  };

  // Decide if we show navigation based on step (hide in Booth)
  const showNav = step !== AppStep.SHOOTING;

  return (
    <div className="flex flex-col md:flex-col h-[100dvh] w-full overflow-hidden bg-gray-50">
       
       {/* Mobile Language Switcher Overlay for Home */}
       {step === AppStep.HOME && (
         <div className="md:hidden absolute top-4 right-4 z-50">
            <button onClick={() => setLang(lang === Language.EN ? Language.ZH : Language.EN)} className="bg-white/80 backdrop-blur px-3 py-1 rounded-full text-sm font-bold shadow">
                {lang === Language.EN ? '中文' : 'EN'}
            </button>
         </div>
       )}

       {showNav && (
         <Navigation 
            currentStep={step} 
            setStep={setStep}
            lang={lang}
            setLang={setLang}
         />
       )}

       <main className="flex-1 relative h-full overflow-hidden bg-gray-50">
         {renderContent()}
       </main>
    </div>
  );
};

export default App;
