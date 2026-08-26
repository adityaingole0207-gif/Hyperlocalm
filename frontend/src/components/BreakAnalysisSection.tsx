import React from 'react';
import { AlertTriangle, ShieldCheck, Droplets, Sun, Calendar, Info, Layers } from 'lucide-react';
import { LanguageType } from '../types';
import { getTranslation } from '../i18n/translations';

interface BreakAnalysisSectionProps {
  breakDetails: any;
  currentLanguage: LanguageType;
}

export const BreakAnalysisSection: React.FC<BreakAnalysisSectionProps> = ({
  breakDetails,
  currentLanguage
}) => {
  const t = getTranslation(currentLanguage);

  if (!breakDetails) return null;

  const isSevere = breakDetails.severity === 'Severe' || breakDetails.severity === 'Critical';
  const isModerate = breakDetails.severity === 'Moderate' || breakDetails.severity === 'Warning';

  const getImpactText = () => {
    if (currentLanguage === 'mr' && breakDetails.agricultural_impact_mr) return breakDetails.agricultural_impact_mr;
    if (currentLanguage === 'hi' && breakDetails.agricultural_impact_hi) return breakDetails.agricultural_impact_hi;
    return breakDetails.agricultural_impact;
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-5">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center space-x-2">
            <span className={`w-2.5 h-2.5 rounded-full ${
              isSevere ? 'bg-red-500' : (isModerate ? 'bg-amber-500' : 'bg-emerald-500')
            }`}></span>
            <h3 className="text-base font-extrabold text-gov-navy">
              Monsoon Break (Dry Spell) Prediction & Crop Stress Analysis
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitors northward shift of the monsoon trough towards the Himalayan foothills and surface pressure recovery
          </p>
        </div>

        <div className={`px-3 py-1 rounded-full text-xs font-bold border ${
          isSevere
            ? 'bg-red-50 text-red-800 border-red-200'
            : (isModerate ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-emerald-50 text-emerald-800 border-emerald-200')
        }`}>
          {breakDetails.break_status}
        </div>
      </div>

      {/* 4 Break Metric Highlight Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        
        {/* Break Probability */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Break Probability</span>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {breakDetails.break_probability_pct}%
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {breakDetails.break_probability_pct >= 50 ? 'Elevated break spell risk' : 'Normal rainfall persistence'}
          </p>
        </div>

        {/* Expected Duration */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Expected Duration</span>
          <div className="text-2xl font-black text-gov-navy mt-1">
            {breakDetails.duration_range_str}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {breakDetails.expected_start_date ? `Starting ~${breakDetails.expected_start_date}` : 'No break in 10-day window'}
          </p>
        </div>

        {/* Rainfall Deficit */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Rainfall Reduction</span>
          <div className="text-2xl font-black text-amber-700 mt-1">
            -{breakDetails.rainfall_reduction_pct}%
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Compared to normal seasonal LPA
          </p>
        </div>

        {/* Soil Moisture Depletion */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Soil Moisture Stress</span>
          <div className="text-sm font-black text-slate-800 mt-2">
            {breakDetails.soil_moisture_depletion_rate}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Root zone depletion index
          </p>
        </div>

      </div>

      {/* Agricultural Impact & Contingency Guidelines */}
      <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
        <div className="flex items-center space-x-2 text-amber-900 font-bold text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-700" />
          <span>Agricultural Impact Assessment & Advisory:</span>
        </div>
        <p className="text-xs text-amber-900 leading-relaxed font-medium">
          "{getImpactText()}"
        </p>
      </div>

    </div>
  );
};
