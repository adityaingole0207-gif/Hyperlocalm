import React, { useState } from 'react';
import { Sprout, Volume2, ShieldCheck, CheckSquare, AlertCircle, Filter } from 'lucide-react';
import { FarmerAdvisoryItem, LanguageType } from '../types';
import { getTranslation } from '../i18n/translations';

interface FarmerAdvisorySectionProps {
  advisories: FarmerAdvisoryItem[];
  currentLanguage: LanguageType;
  villageName: string;
}

export const FarmerAdvisorySection: React.FC<FarmerAdvisorySectionProps> = ({
  advisories,
  currentLanguage,
  villageName
}) => {
  const t = getTranslation(currentLanguage);
  const [selectedCrop, setSelectedCrop] = useState<string>('All');
  const [isSpeaking, setIsSpeaking] = useState<number | null>(null);

  const crops = ['All', 'Soybean', 'Cotton', 'Sugarcane', 'Rice', 'Onion'];

  const filteredAdvisories = selectedCrop === 'All'
    ? advisories
    : advisories.filter(a => a.crop_name.toLowerCase() === selectedCrop.toLowerCase());

  const getTitle = (item: FarmerAdvisoryItem) => {
    if (currentLanguage === 'mr') return item.title_mr;
    if (currentLanguage === 'hi') return item.title_hi;
    return item.title_en;
  };

  const getContent = (item: FarmerAdvisoryItem) => {
    if (currentLanguage === 'mr') return item.content_mr;
    if (currentLanguage === 'hi') return item.content_hi;
    return item.content_en;
  };

  const getActionItem = (item: FarmerAdvisoryItem) => {
    if (currentLanguage === 'mr') return item.action_item_mr;
    if (currentLanguage === 'hi') return item.action_item_hi;
    return item.action_item_en;
  };

  const handleSpeak = (text: string, id: number) => {
    if (!('speechSynthesis' in window)) {
      alert("Text-to-speech audio is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (currentLanguage === 'mr') utterance.lang = 'mr-IN';
    else if (currentLanguage === 'hi') utterance.lang = 'hi-IN';
    else utterance.lang = 'en-IN';

    utterance.onstart = () => setIsSpeaking(id);
    utterance.onend = () => setIsSpeaking(null);
    utterance.onerror = () => setIsSpeaking(null);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-5">
      
      {/* Header & Crop Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800">
            <Sprout className="w-4 h-4 text-emerald-800" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-gov-navy">
              {t.advisoryHeading} ({villageName})
            </h3>
            <p className="text-xs text-slate-500">
              Simple, actionable rural advice in English, Hindi, and Marathi
            </p>
          </div>
        </div>

        {/* Crop Selector Chips */}
        <div className="flex items-center flex-wrap gap-1.5 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400 mr-1" />
          {crops.map((crop) => (
            <button
              key={crop}
              onClick={() => setSelectedCrop(crop)}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                selectedCrop === crop
                  ? 'bg-emerald-700 text-white font-bold shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {crop === 'All' ? t.allCrops : crop}
            </button>
          ))}
        </div>
      </div>

      {/* Advisory Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAdvisories.map((adv) => {
          const title = getTitle(adv);
          const content = getContent(adv);
          const action = getActionItem(adv);
          const isCurrentlySpeaking = isSpeaking === adv.id;

          return (
            <div
              key={adv.id}
              className="bg-gradient-to-br from-emerald-50/40 via-white to-slate-50 p-4 rounded-xl border border-emerald-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded uppercase">
                        {adv.crop_name} • {adv.advisory_type}
                      </span>
                      <span className="text-[10px] text-slate-400">{adv.stage}</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 mt-1">
                      {title}
                    </h4>
                  </div>

                  {/* Audio Speaker Button */}
                  <button
                    onClick={() => handleSpeak(`${title}. ${content}. ${action || ''}`, adv.id)}
                    className={`p-2 rounded-lg border transition-all active:scale-95 ${
                      isCurrentlySpeaking
                        ? 'bg-emerald-600 text-white border-emerald-600 animate-pulse'
                        : 'bg-white hover:bg-emerald-50 text-emerald-800 border-slate-200'
                    }`}
                    title="Listen in voice (Text-to-Speech)"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed font-normal">
                  {content}
                </p>
              </div>

              {/* Action Item Box */}
              {action && (
                <div className="bg-white p-2.5 rounded-lg border border-emerald-200/80 flex items-start space-x-2 text-xs text-emerald-950 font-semibold">
                  <CheckSquare className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                  <span>{action}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Official Disclaimer */}
      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start space-x-2 text-[11px] text-slate-500">
        <ShieldCheck className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
        <p className="leading-tight">
          {t.advisoryDisclaimer}
        </p>
      </div>

    </div>
  );
};
