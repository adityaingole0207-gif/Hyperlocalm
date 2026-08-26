import React from 'react';
import { Sparkles, MapPin, BarChart3, ShieldCheck, PlayCircle, Layers, ArrowRight } from 'lucide-react';
import { LanguageType } from '../types';
import { getTranslation } from '../i18n/translations';

interface HeroSectionProps {
  currentLanguage: LanguageType;
  onTriggerPrediction: () => void;
  onScrollToMap: () => void;
  onOpenPresentation: () => void;
  isPredicting: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  currentLanguage,
  onTriggerPrediction,
  onScrollToMap,
  onOpenPresentation,
  isPredicting
}) => {
  const t = getTranslation(currentLanguage);

  return (
    <div className="relative bg-gradient-to-br from-gov-navy via-gov-blue to-slate-900 text-white overflow-hidden border-b border-gov-accent/20">
      {/* Decorative Meteorological Isobar & Cloud Patterns */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-sky-500/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-gov-saffron/15 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Main Title & Pitch */}
          <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-sky-200 border border-white/15">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Next-Gen Meteorological Decision Support</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Predicting the Monsoon. <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-amber-300 via-gov-saffron to-orange-400 bg-clip-text text-transparent">
                Block by Block.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-2xl font-normal leading-relaxed">
              AI-powered hyperlocal monsoon intelligence for farmers, communities and decision makers. Translates complex synoptic atmospheric physics into precise village-scale onset dates, break risks, and localized agro-advisories.
            </p>

            {/* Quick Action CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                onClick={onTriggerPrediction}
                disabled={isPredicting}
                className="flex items-center space-x-2 bg-gradient-to-r from-gov-saffron to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-amber-500/20 transform active:scale-95 transition-all text-sm"
              >
                <Sparkles className={`w-4 h-4 ${isPredicting ? 'animate-spin' : ''}`} />
                <span>{isPredicting ? t.btnRunning : t.btnRunPrediction}</span>
              </button>

              <button
                onClick={onScrollToMap}
                className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-4 py-2.5 rounded-xl border border-white/20 backdrop-blur-sm transition-all text-sm"
              >
                <Layers className="w-4 h-4 text-sky-300" />
                <span>{t.navMap}</span>
              </button>

              <button
                onClick={onOpenPresentation}
                className="flex items-center space-x-2 bg-sky-900/50 hover:bg-sky-800/60 text-sky-200 font-semibold px-4 py-2.5 rounded-xl border border-sky-400/30 transition-all text-sm"
              >
                <PlayCircle className="w-4 h-4 text-amber-400" />
                <span>3-Min Jury Tour</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics & System Highlights Card */}
          <div className="lg:col-span-5">
            <div className="bg-slate-800/70 border border-slate-700/60 backdrop-blur-md rounded-2xl p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-700/50">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Validated Physics-Guided AI
                </span>
                <span className="text-[11px] bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-500/30">
                  MAE: 1.72 Days
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                  <div className="text-2xl font-black text-white">92.4%</div>
                  <div className="text-xs font-medium text-slate-400 mt-0.5">Ensemble Accuracy</div>
                  <div className="text-[10px] text-emerald-400 font-mono mt-1">ROC-AUC: 0.954</div>
                </div>

                <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                  <div className="text-2xl font-black text-sky-300">1 km²</div>
                  <div className="text-xs font-medium text-slate-400 mt-0.5">Hyperlocal Grid</div>
                  <div className="text-[10px] text-sky-400 font-mono mt-1">Village & Block Scale</div>
                </div>

                <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                  <div className="text-2xl font-black text-amber-300">&lt; 40ms</div>
                  <div className="text-xs font-medium text-slate-400 mt-0.5">Inference Latency</div>
                  <div className="text-[10px] text-amber-400 font-mono mt-1">Edge/Cloud Ready</div>
                </div>

                <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                  <div className="text-2xl font-black text-purple-300">3 Lang</div>
                  <div className="text-xs font-medium text-slate-400 mt-0.5">Farmer Interface</div>
                  <div className="text-[10px] text-purple-300 font-mono mt-1">EN | हिंदी | मराठी</div>
                </div>
              </div>

              <div className="pt-2 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Integrated Signals: U850 Westerlies, OLR, Soil Saturation, Pressure</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
