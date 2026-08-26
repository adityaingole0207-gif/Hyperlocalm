import React, { useState } from 'react';
import { Sparkles, Sliders, RefreshCw, CheckCircle2, Play, Zap, ArrowRight } from 'lucide-react';
import { LanguageType } from '../types';
import { getTranslation } from '../i18n/translations';

interface PredictionRunnerProps {
  villageName: string;
  isPredicting: boolean;
  onExecutePrediction: (surge: boolean, customParams?: { u850?: number; olr?: number; hum?: number }) => void;
  currentLanguage: LanguageType;
}

export const PredictionRunner: React.FC<PredictionRunnerProps> = ({
  villageName,
  isPredicting,
  onExecutePrediction,
  currentLanguage
}) => {
  const t = getTranslation(currentLanguage);

  const [showAdvancedSliders, setShowAdvancedSliders] = useState(false);
  const [customWind, setCustomWind] = useState(14.0); // m/s
  const [customOlr, setCustomOlr] = useState(195.0); // W/m2
  const [customHum, setCustomHum] = useState(82.0); // %

  const pipelineSteps = [
    { name: "1. Meteorological Sensor Ingestion", desc: "850hPa Zonal Winds, OLR, Soil Saturation" },
    { name: "2. Spatial & Temporal Feature Extraction", desc: "Rainfall persistence, moisture flux, Julian DOY" },
    { name: "3. Multi-Model Ensemble Inference", desc: "Random Forest + Gradient Boosting + XGBoost" },
    { name: "4. Isotonic Probability Calibration", desc: "Brier-score optimized onset probability" },
    { name: "5. Multilingual Farmer Advisory Engine", desc: "Localized crop recommendations (EN/HI/MR)" }
  ];

  const handleStandardRun = () => {
    onExecutePrediction(false);
  };

  const handleSurgeRun = () => {
    onExecutePrediction(true);
  };

  const handleCustomParamRun = () => {
    onExecutePrediction(false, {
      u850: customWind,
      olr: customOlr,
      hum: customHum
    });
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 via-gov-navy to-slate-900 text-white rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-xl space-y-5">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-gov-saffron animate-ping"></span>
            <h3 className="text-base sm:text-lg font-black text-white">
              AI Hyperlocal Prediction Engine ({villageName})
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time inference pipeline combining physical atmospheric dynamics & ensemble machine learning
          </p>
        </div>

        {/* Execution Triggers */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleStandardRun}
            disabled={isPredicting}
            className="flex items-center space-x-2 bg-gradient-to-r from-gov-saffron to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
          >
            <Sparkles className={`w-4 h-4 ${isPredicting ? 'animate-spin' : ''}`} />
            <span>{isPredicting ? t.btnRunning : t.btnRunPrediction}</span>
          </button>

          <button
            onClick={handleSurgeRun}
            disabled={isPredicting}
            className="flex items-center space-x-1.5 bg-emerald-600/30 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/40 font-bold px-3 py-2 rounded-xl text-xs active:scale-95 transition-all"
            title="Simulate Arabian Sea strong westerly onset surge"
          >
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Simulate Monsoon Surge</span>
          </button>

          <button
            onClick={() => setShowAdvancedSliders(!showAdvancedSliders)}
            className={`p-2 rounded-xl border text-xs font-semibold transition-all ${
              showAdvancedSliders
                ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
            }`}
            title="Toggle interactive parameter sliders"
          >
            <Sliders className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Simulation Sliders for SIH Jury Demonstrations */}
      {showAdvancedSliders && (
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-sky-300">
            <span>Interactive Synoptic Parameter Simulator (What-If Analysis)</span>
            <span className="text-[10px] text-slate-400">Drag sliders to test meteorological sensitivity</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {/* Wind */}
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>850 hPa Westerly Wind:</span>
                <span className="font-mono font-bold text-amber-300">{(customWind * 1.94384).toFixed(1)} kt</span>
              </div>
              <input
                type="range"
                min="4"
                max="22"
                step="0.5"
                value={customWind}
                onChange={(e) => setCustomWind(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-gov-saffron"
              />
            </div>

            {/* OLR */}
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Convective OLR:</span>
                <span className="font-mono font-bold text-emerald-300">{customOlr} W/m²</span>
              </div>
              <input
                type="range"
                min="160"
                max="260"
                step="2"
                value={customOlr}
                onChange={(e) => setCustomOlr(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
            </div>

            {/* Humidity */}
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Relative Humidity:</span>
                <span className="font-mono font-bold text-sky-300">{customHum}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="95"
                step="1"
                value={customHum}
                onChange={(e) => setCustomHum(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-400"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleCustomParamRun}
              className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-4 py-1.5 rounded-lg text-xs transition-all shadow"
            >
              Apply Simulated Atmospheric State & Recompute
            </button>
          </div>
        </div>
      )}

      {/* 5-Step ML Architecture Pipeline Steps */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
        {pipelineSteps.map((step, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-xl border text-xs transition-all ${
              isPredicting
                ? 'bg-slate-800/90 border-gov-saffron/40 animate-pulse'
                : 'bg-slate-800/50 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center space-x-1.5 text-slate-300 font-bold text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span className="truncate">{step.name}</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 leading-snug">
              {step.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
