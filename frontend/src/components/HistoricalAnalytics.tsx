import React from 'react';
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend
} from 'recharts';
import { History, TrendingUp, Calendar, Droplets } from 'lucide-react';
import { HistoricalRecord, LanguageType } from '../types';
import { getTranslation } from '../i18n/translations';

interface HistoricalAnalyticsProps {
  historicalData: HistoricalRecord[];
  villageName: string;
  currentLanguage: LanguageType;
}

export const HistoricalAnalytics: React.FC<HistoricalAnalyticsProps> = ({
  historicalData,
  villageName,
  currentLanguage
}) => {
  const t = getTranslation(currentLanguage);

  if (!historicalData || historicalData.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gov-navy/10 flex items-center justify-center text-gov-navy">
              <History className="w-4 h-4 text-gov-navy" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-gov-navy">
                10-Year Historical Climatology & Prediction Validation ({villageName})
              </h3>
              <p className="text-xs text-slate-500">
                Comparison of actual historical monsoon onset dates, model back-tested predictions, and break durations (2016–2025)
              </p>
            </div>
          </div>
        </div>

        <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-mono font-bold">
          10 Seasons (2016–2025)
        </span>
      </div>

      {/* Chart 1: Annual Rainfall vs Long Period Average (LPA) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span>Annual Monsoon Rainfall (mm) vs Normal LPA</span>
          <span className="text-slate-400 font-mono text-[11px]">Normal: ~1150 mm</span>
        </div>
        <div className="h-64 w-full bg-slate-50 rounded-xl p-2 border border-slate-200">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={historicalData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis unit="mm" tick={{ fontSize: 10, fill: '#64748b' }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                formatter={(val: any, name: string) => [`${val} mm`, name === 'season_rainfall_mm' ? 'Recorded Rainfall' : 'Normal LPA']}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
              <Bar dataKey="season_rainfall_mm" name="Recorded Rainfall" fill="#0284c7" radius={[4, 4, 0, 0]} />
              <Bar dataKey="normal_rainfall_mm" name="Normal LPA" fill="#94a3b8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Historical Monsoon Break Frequency & Days */}
      <div className="space-y-2 pt-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span>Monsoon Break Spells: Total Dry Days per Kharif Season</span>
          <span className="text-amber-700 font-mono text-[11px]">Drought Mitigation Metric</span>
        </div>
        <div className="h-52 w-full bg-slate-50 rounded-xl p-2 border border-slate-200">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={historicalData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis unit="d" tick={{ fontSize: 10, fill: '#64748b' }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                formatter={(val: any) => [`${val} days`, 'Break Duration']}
              />
              <Line type="monotone" dataKey="total_break_days" stroke="#ea580c" strokeWidth={2.5} dot={{ r: 4, fill: '#ea580c' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Historical Data Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="min-w-full text-xs text-left">
          <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
            <tr>
              <th className="px-3 py-2">Year</th>
              <th className="px-3 py-2">Official Onset Date</th>
              <th className="px-3 py-2">AI Back-Test Prediction</th>
              <th className="px-3 py-2">Prediction Error</th>
              <th className="px-3 py-2">Monsoon Rainfall</th>
              <th className="px-3 py-2">Anomaly %</th>
              <th className="px-3 py-2">Break Days</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
            {historicalData.map((rec) => (
              <tr key={rec.year} className="hover:bg-slate-50 transition-colors">
                <td className="px-3 py-2 font-bold text-gov-navy">{rec.year}</td>
                <td className="px-3 py-2">{rec.official_onset_date}</td>
                <td className="px-3 py-2 text-emerald-700 font-semibold">{rec.predicted_onset_date}</td>
                <td className="px-3 py-2">
                  <span className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] ${
                    rec.prediction_error_days === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {rec.prediction_error_days === 0 ? 'Exact Match (0d)' : `±${rec.prediction_error_days} day`}
                  </span>
                </td>
                <td className="px-3 py-2 font-mono">{rec.season_rainfall_mm} mm</td>
                <td className="px-3 py-2">
                  <span className={`font-bold ${rec.rainfall_anomaly_pct >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                    {rec.rainfall_anomaly_pct >= 0 ? `+${rec.rainfall_anomaly_pct}%` : `${rec.rainfall_anomaly_pct}%`}
                  </span>
                </td>
                <td className="px-3 py-2 font-mono text-amber-700 font-bold">{rec.total_break_days} days</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};
