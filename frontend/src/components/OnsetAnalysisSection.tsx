import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Calendar, CheckCircle2, XCircle, Activity, Wind, CloudRain, Clock } from 'lucide-react';
import { LanguageType } from '../types';
import { getTranslation } from '../i18n/translations';

interface OnsetAnalysisSectionProps {
  onsetDetails: any;
  currentLanguage: LanguageType;
}

export const OnsetAnalysisSection: React.FC<OnsetAnalysisSectionProps> = ({
  onsetDetails,
  currentLanguage
}) => {
  const t = getTranslation(currentLanguage);

  if (!onsetDetails) return null;

  const signals = onsetDetails.onset_signals || {};
  const curveData = onsetDetails.probability_curve || [];

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <h3 className="text-base font-extrabold text-gov-navy">
              Monsoon Onset Dynamics & Physical Signal Compliance
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Evaluates multi-variable synoptic atmospheric criteria (IMD Standard Criteria + ML probability calibration)
          </p>
        </div>

        {/* Status Pill */}
        <div className="inline-flex items-center space-x-2 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold">
          <Clock className="w-3.5 h-3.5" />
          <span>{onsetDetails.current_onset_status} ({onsetDetails.days_until_onset} {t.daysLeft})</span>
        </div>
      </div>

      {/* 2-Column: Physical Signals Checklist & Climatology Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: IMD Synoptic Criteria Signals */}
        <div className="lg:col-span-6 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            IMD Physical Criteria Signals Checklist
          </h4>

          <div className="space-y-2">
            {Object.keys(signals).map((key, idx) => {
              const sig = signals[key];
              const isMet = sig.is_met;

              return (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                    isMet ? 'bg-emerald-50/50 border-emerald-200' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className="mt-0.5">
                      {isMet ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        {sig.name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {sig.impact}
                      </div>
                    </div>
                  </div>

                  <div className="text-right text-xs">
                    <span className="font-mono font-bold text-slate-800">
                      {sig.value}
                    </span>
                    <div className="text-[10px] text-slate-400">
                      Req: {sig.threshold}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Historical Climatology Difference Box */}
          <div className="p-3.5 rounded-xl bg-gov-navy text-white flex items-center justify-between text-xs">
            <div>
              <span className="text-sky-300 text-[11px]">IMD 50-Year Normal:</span>
              <div className="font-bold text-sm text-white">{onsetDetails.historical_average_date}</div>
            </div>
            <div className="text-center">
              <span className="text-sky-300 text-[11px]">2026 Prediction:</span>
              <div className="font-bold text-sm text-amber-300">{onsetDetails.predicted_onset_date}</div>
            </div>
            <div className="text-right">
              <span className="text-sky-300 text-[11px]">Variance:</span>
              <div className="font-bold text-sm text-emerald-400">{onsetDetails.difference_days_text}</div>
            </div>
          </div>
        </div>

        {/* Right: Cumulative Probability Curve (Recharts AreaChart) */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Calibrated Onset Probability Sigmoid Curve
            </h4>
            <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
              Peak: {onsetDetails.onset_probability_pct}%
            </span>
          </div>

          <div className="h-60 w-full bg-slate-50 rounded-xl p-2 border border-slate-200">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={curveData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="onsetGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date_str" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                  formatter={(value: any) => [`${value}%`, 'Onset Probability']}
                  labelFormatter={(label) => `Date: ${label}`}
                />
                <Area type="monotone" dataKey="cumulative_probability_pct" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#onsetGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[11px] text-slate-500 italic text-center">
            *Probabilities calibrated with isotonic regression using 1,850 historical Maharashtra observation days.
          </p>
        </div>

      </div>
    </div>
  );
};
