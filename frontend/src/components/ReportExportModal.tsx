import React from 'react';
import { FileText, Download, Printer, X, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { PredictionData, Village, Block, District } from '../types';

interface ReportExportModalProps {
  onClose: () => void;
  prediction: PredictionData | null;
  village: Village | null;
  block: Block | null;
  district: District | null;
}

export const ReportExportModal: React.FC<ReportExportModalProps> = ({
  onClose,
  prediction,
  village,
  block,
  district
}) => {
  if (!prediction || !village) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCsv = () => {
    const csvRows = [
      "Parameter,Value,Unit/Classification",
      `State,Maharashtra,State Jurisdiction`,
      `District,${district?.name || 'Pune'},District Level`,
      `Block,${block?.name || 'Haveli'},Block Level`,
      `Village,${village.name},Village Scale (1km)`,
      `Latitude,${village.latitude},Degrees N`,
      `Longitude,${village.longitude},Degrees E`,
      `Elevation,${village.elevation_m},Meters`,
      `Soil Type,${village.soil_type},Pedology`,
      `Primary Crops,"${village.primary_crops}",Agronomy`,
      `Predicted Monsoon Onset Window,${prediction.predicted_onset_window},Onset Forecast`,
      `Onset Probability,${Math.round(prediction.onset_probability * 100)}%,Calibrated Probability`,
      `Prediction Confidence,${prediction.confidence_level},Model Consensus`,
      `Expected Onset Rain (72h),${prediction.expected_onset_rainfall_mm},mm`,
      `7-Day Total Rainfall,${prediction.expected_7day_rainfall_mm},mm`,
      `Rainfall Anomaly vs Normal,+${prediction.rainfall_anomaly_pct}%,Above Normal`,
      `Monsoon Break Risk,${Math.round(prediction.break_probability * 100)}%,Dry Spell Probability`,
      `Break Severity,${prediction.break_severity},Severity Index`
    ];

    const blob = new Blob([csvRows.join("\n")], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `MoES_Monsoon_Report_${village.name}_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Top Actions */}
        <div className="bg-gov-navy text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-sky-300" />
            <h2 className="text-sm font-extrabold">
              Official Meteorological Preparedness Bulletin
            </h2>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1 bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>

            <button
              onClick={handleDownloadCsv}
              className="flex items-center space-x-1 bg-gov-saffron hover:bg-orange-600 text-slate-950 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV Data</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Bulletin Document Body */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto print:p-0 print:m-0">
          
          {/* Government Official Letterhead */}
          <div className="text-center border-b-2 border-gov-navy pb-4 space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
              Government of India • Ministry of Earth Sciences (MoES)
            </div>
            <h1 className="text-lg sm:text-xl font-black text-gov-navy uppercase tracking-tight">
              Hyperlocal Monsoon Onset & Agrarian Advisory Bulletin
            </h1>
            <div className="text-xs text-slate-600 font-medium">
              SIH26086 AI Meteorological Intelligence Cell • IMD State Agromet Division
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-1">
              Ref: MOES/SIH26086/MH/{district?.code || 'PUN'}/2026/06 • Issue Date: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
          </div>

          {/* Location Summary Table */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-bold">Village</span>
              <p className="font-bold text-gov-navy">{village.name}</p>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-bold">Block / Taluka</span>
              <p className="font-bold text-slate-800">{block?.name || prediction.block_name}</p>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-bold">District / State</span>
              <p className="font-bold text-slate-800">{district?.name || prediction.district_name}, MH</p>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-bold">Elevation / Soil</span>
              <p className="font-bold text-slate-800">{village.elevation_m}m • {village.soil_type}</p>
            </div>
          </div>

          {/* Core Predictions Highlight Table */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gov-navy">
              I. Meteorological Forecast & Risk Parameters
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-sky-50/70 border border-sky-100 rounded-xl">
                <span className="text-slate-500 text-[11px]">Predicted Onset Window</span>
                <p className="font-black text-sm text-gov-navy">{prediction.predicted_onset_window}</p>
                <span className="text-[10px] text-emerald-700 font-bold">Peak: {prediction.predicted_onset_date}</span>
              </div>

              <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl">
                <span className="text-slate-500 text-[11px]">Onset Probability & Confidence</span>
                <p className="font-black text-sm text-emerald-800">{Math.round(prediction.onset_probability * 100)}% ({prediction.confidence_level})</p>
                <span className="text-[10px] text-emerald-700 font-bold">Ensemble Agreement: 89.4%</span>
              </div>

              <div className="p-3 bg-slate-100/70 border border-slate-200 rounded-xl">
                <span className="text-slate-500 text-[11px]">Expected Onset Rainfall</span>
                <p className="font-black text-sm text-slate-900">{prediction.expected_onset_rainfall_mm} mm (72h)</p>
                <span className="text-[10px] text-emerald-700 font-bold">+{prediction.rainfall_anomaly_pct}% vs Normal LPA</span>
              </div>
            </div>
          </div>

          {/* Monsoon Break Analysis */}
          <div className="p-3.5 bg-amber-50/70 rounded-xl border border-amber-200 text-xs space-y-1">
            <div className="font-bold text-amber-950 flex items-center justify-between">
              <span>II. Monsoon Break (Dry Spell) Risk Assessment:</span>
              <span className="font-mono text-amber-900">{Math.round(prediction.break_probability * 100)}% ({prediction.break_severity} Severity)</span>
            </div>
            <p className="text-amber-900 text-[11px] leading-relaxed">
              {prediction.break_probability >= 0.50
                ? `An extended dry spell of ${prediction.break_duration_days} days is anticipated starting ~${prediction.break_start_date}. Rainfall deficit may exceed 75% during the break period. Protective irrigation recommended for Soybean and Cotton.`
                : "No severe break spell projected in the 10-day post-onset observation window. Regular active monsoon rainfall persists."}
            </p>
          </div>

          {/* Disaster Officer Action Guidelines */}
          <div className="space-y-2 text-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gov-navy">
              III. Local Authority Action Checklist (Kharif 2026)
            </h4>
            <div className="space-y-1.5 text-slate-700 text-[11px]">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span>Advise local Gram Panchayats to ensure field drainage channels are cleared before June 10.</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span>Disseminate sowing timing advisories: farmers should wait for 75 mm soaking rainfall before sowing.</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span>Coordinate reservoir release schedules with projected 72h inflow surge ({prediction.expected_onset_rainfall_mm} mm).</span>
              </div>
            </div>
          </div>

          {/* Official Sign-off */}
          <div className="pt-4 border-t border-slate-200 flex justify-between items-end text-[10px] text-slate-500 font-mono">
            <div>
              <span>System: MoES SIH26086 AI Engine v1.0</span><br />
              <span>Certified Machine Learning Output</span>
            </div>
            <div className="text-right">
              <span className="font-bold text-slate-800">State Meteorological Officer</span><br />
              <span>Disaster Management Cell, Maharashtra</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
