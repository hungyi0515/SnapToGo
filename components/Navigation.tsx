import React from 'react';
import { AppStep, Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface Props {
  currentStep: AppStep;
  setStep: (step: AppStep) => void;
  lang: Language;
  setLang: (lang: Language) => void;
}

export const Navigation: React.FC<Props> = ({ currentStep, setStep, lang, setLang }) => {
  const t = TRANSLATIONS[lang];

  const NavItem = ({ step, label, icon }: { step: AppStep; label: string; icon: React.ReactNode }) => (
    <button
      onClick={() => setStep(step)}
      className={`flex flex-col md:flex-row items-center md:justify-center md:space-x-2 p-2 md:px-4 md:py-2 rounded-xl transition-colors flex-1 md:flex-none
        ${currentStep === step ? 'bg-indigo-100 text-indigo-700 font-bold' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'}
      `}
    >
      {icon}
      <span className="text-[10px] md:text-sm mt-1 md:mt-0">{label}</span>
    </button>
  );

  return (
    <>
      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 z-40 pb-safe-extra">
        <nav className="flex justify-around p-2">
          <NavItem 
            step={AppStep.HOME} 
            label={t.home} 
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>} 
          />
          <NavItem 
            step={AppStep.CONTACT} 
            label={t.contact} 
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>} 
          />
          <NavItem 
            step={AppStep.DONATE} 
            label={t.support} 
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>} 
          />
          <NavItem 
            step={AppStep.FAQ} 
            label={t.faq} 
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} 
          />
        </nav>
      </div>

      {/* Desktop Top Nav */}
      <div className="hidden md:flex w-full bg-white border-b border-gray-200 items-center justify-between px-6 py-3 z-40">
        <div className="flex items-center space-x-8">
          <h1 className="text-xl font-bold text-indigo-600 cursor-pointer" onClick={() => setStep(AppStep.HOME)}>SimpleSnap</h1>
          
          <nav className="flex space-x-2">
            <NavItem 
              step={AppStep.HOME} 
              label={t.home} 
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>} 
            />
            <NavItem 
              step={AppStep.CONTACT} 
              label={t.contact} 
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>} 
            />
            <NavItem 
              step={AppStep.DONATE} 
              label={t.support} 
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>} 
            />
            <NavItem 
              step={AppStep.FAQ} 
              label={t.faq} 
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} 
            />
          </nav>
        </div>

        <button
          onClick={() => setLang(lang === Language.EN ? Language.ZH : Language.EN)}
          className="py-2 px-4 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors flex items-center space-x-2"
        >
          <span>{lang === Language.EN ? 'English' : '中文'}</span>
        </button>
      </div>
    </>
  );
};