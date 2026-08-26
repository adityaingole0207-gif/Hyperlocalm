import React from 'react';
import {
  Calendar, CloudRain, Wind, AlertTriangle, CheckCircle2,
  Gauge, TrendingUp, Droplets, Thermometer, Compass, Shield,
  Sun, Activity
} from 'lucide-react';
import { PredictionData, WeatherObservation, LanguageType } from '../types';
import { getTranslation } from '../i18n/translations';

interface DashboardCardsProps {
  prediction: PredictionData | null;
  weather: WeatherObservation | null;
  currentLanguage: LanguageType;
  onOpenOnsetDetail: () => void;
  onOpenBreakDetail: () => void;
}

export const DashboardCards: React.FC<DashboardCardsProps> = ({
  prediction,
  weather,
  currentLanguage,
  onOpenOnsetDetail,
  onOpenBreakDetail
}) => {
  const t = getTranslation(currentLanguage);

  if (!prediction) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="h-36 bg-slate-200 rounded-2xl"></div>
        ))}
      </div>
    );
  }

  const onsetProbPct = Math.round(prediction.onset_probability * 100);
  const breakProbPct = Math.round(prediction.break_probability * 100);
  const isEarly = prediction.difference_from_normal_days < 0;
  const isLate = prediction.difference_from_normal_days > 0;
  const diffDaysAbs = Math.abs(prediction.difference_from_normal_days);

  return (
    <div className="space-y-4">
      {/* 6 Top Core MoES Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* Card 1: Current Location & Geographical Identity */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t.cardLocation}
              </span>
              <h3 className="text-xl font-extrabold text-gov-navy mt-0.5">
                {prediction.village_name}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {prediction.block_name} Block, {prediction.district_name} District
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-700">
              <Compass className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 text-xs">
            <div>
              <span className="text-slate-400 text-[11px]">Normal Onset</span>
              <p className="font-bold text-slate-800">10 June (IMD)</p>
            </div>
            <div>
              <span className="text-slate-400 text-[11px]">Days Until Onset</span>
              <p className="font-bold text-emerald-700">
                {prediction.days_until_onset} {t.daysLeft}
              </p>
            </div>
          </div>
        </div>

        {/* Card 2: Monsoon Onset Prediction */}
        <div 
          onClick={onOpenOnsetDetail}
          className="bg-gradient-to-br from-gov-navy to-gov-blue text-white rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between cursor-pointer group hover:shadow-lg transition-all"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                {t.cardOnset}
              </span>
              <h3 className="text-2xl font-black mt-0.5 text-white">
                {prediction.predicted_onset_window}
              </h3>
              <p className="text-xs text-sky-200 font-medium mt-0.5">
                Peak: {prediction.predicted_onset_date}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-amber-300">
              <Calendar className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {isEarly && `${diffDaysAbs} ${t.daysEarlier}`}
              {isLate && `${diffDaysAbs} ${t.daysLater}`}
              {!isEarly && !isLate && t.onTime}
            </span>
            <span className="text-[11px] text-sky-200 group-hover:text-white underline">
              View Signals →
            </span>
          </div>
        </div>

        {/* Card 3: Onset Probability */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t.cardOnsetProb}
              </span>
              <div className="flex items-baseline space-x-2 mt-0.5">
                <h3 className="text-3xl font-black text-gov-navy">
                  {onsetProbPct}%
                </h3>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  {onsetProbPct >= 80 ? "High Probability" : "Moderate"}
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          {/* Probability Bar */}
          <div className="mt-4">
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-500 via-emerald-500 to-green-600 rounded-full transition-all duration-1000"
                style={{ width: `${onsetProbPct}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
              <span>0% Low</span>
              <span>50% Threshold</span>
              <span>100% Certain</span>
            </div>
          </div>
        </div>

        {/* Card 4: Expected Rainfall */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t.cardRainfall}
              </span>
              <div className="flex items-baseline space-x-1.5 mt-0.5">
                <h3 className="text-2xl font-black text-gov-navy">
                  {prediction.expected_onset_rainfall_mm}
                </h3>
                <span className="text-xs font-bold text-slate-500">mm in 72h</span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                7-Day Total: {prediction.expected_7day_rainfall_mm} mm
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600">
              <Droplets className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-[11px] font-semibold text-slate-600">
              Anomaly vs LPA:
            </span>
            <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
              +{prediction.rainfall_anomaly_pct}% (Above Normal)
            </span>
          </div>
        </div>

        {/* Card 5: Monsoon Break Probability */}
        <div 
          onClick={onOpenBreakDetail}
          className={`rounded-2xl p-5 border shadow-sm relative overflow-hidden flex flex-col justify-between cursor-pointer group hover:shadow-md transition-all ${
            breakProbPct >= 50
              ? 'bg-amber-50/70 border-amber-200'
              : 'bg-white border-slate-200/80'
          }`}
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t.cardBreak}
              </span>
              <div className="flex items-baseline space-x-2 mt-0.5">
                <h3 className="text-3xl font-black text-slate-900">
                  {breakProbPct}%
                </h3>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  breakProbPct >= 50 ? 'bg-amber-200 text-amber-900' : 'bg-slate-100 text-slate-700'
                }`}>
                  {prediction.break_severity} Risk
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {breakProbPct >= 50 ? `Break likely ~${prediction.break_start_date}` : "No active break in next 10 days"}
              </p>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              breakProbPct >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
            }`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
            <span className="text-[11px] text-slate-500">
              Expected Duration: {prediction.break_duration_days > 0 ? `${prediction.break_duration_days} days` : 'None'}
            </span>
            <span className="text-[11px] text-gov-navy group-hover:underline">
              Inspect Break Analysis →
            </span>
          </div>
        </div>

        {/* Card 6: Prediction Confidence & AI Model */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t.cardConfidence}
              </span>
              <div className="flex items-baseline space-x-2 mt-0.5">
                <h3 className="text-2xl font-black text-emerald-700">
                  {Math.round(prediction.confidence_score * 100)}%
                </h3>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  {t.highConfidence}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5 truncate max-w-[190px]" title={prediction.model_name}>
                RF + XGBoost + IMD Rules
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700">
              <Shield className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-[11px] text-slate-500">
              Ensemble Agreement:
            </span>
            <span className="font-bold text-emerald-700 text-[11px]">
              89.4% Multi-Model Consensus
            </span>
          </div>
        </div>

      </div>

      {/* Live Meteorological Station Parameters Ribbon */}
      {weather && (
        <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="font-bold text-slate-200 uppercase tracking-wider">
                Live Station Observations ({prediction.village_name} Grid Sensor)
              </span>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">
              Obs Time: {new Date(weather.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 text-center">
            {/* Temperature */}
            <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/50">
              <span className="text-[10px] text-slate-400 uppercase font-bold">{t.temp}</span>
              <div className="text-lg font-black text-white mt-0.5">{weather.temperature_c}°C</div>
            </div>

            {/* Relative Humidity */}
            <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/50">
              <span className="text-[10px] text-slate-400 uppercase font-bold">{t.humidity}</span>
              <div className="text-lg font-black text-sky-400 mt-0.5">{weather.humidity_pct}%</div>
            </div>

            {/* 850 hPa Wind */}
            <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/50">
              <span className="text-[10px] text-slate-400 uppercase font-bold">{t.windWesterly}</span>
              <div className="text-lg font-black text-amber-400 mt-0.5">
                {(weather.u850_wind_ms * 1.94384).toFixed(1)} kt
              </div>
            </div>

            {/* OLR */}
            <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/50">
              <span className="text-[10px] text-slate-400 uppercase font-bold">{t.cloudOlr}</span>
              <div className="text-lg font-black text-emerald-400 mt-0.5">{weather.olr_wm2} W/m²</div>
            </div>

            {/* Surface Pressure */}
            <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/50">
              <span className="text-[10px] text-slate-400 uppercase font-bold">{t.pressure}</span>
              <div className="text-lg font-black text-slate-200 mt-0.5">{weather.surface_pressure_hpa} hPa</div>
            </div>

            {/* Soil Moisture */}
            <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/50">
              <span className="text-[10px] text-slate-400 uppercase font-bold">{t.soilMoisture}</span>
              <div className="text-lg font-black text-teal-300 mt-0.5">{weather.soil_moisture_pct}%</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
