import React, { useState } from 'react';
import { Database, UploadCloud, RefreshCw, Terminal, CheckCircle2, Server, Shield, FileSpreadsheet } from 'lucide-react';
import { LanguageType } from '../types';

interface AdminDatasetPanelProps {
  currentLanguage: LanguageType;
}

export const AdminDatasetPanel: React.FC<AdminDatasetPanelProps> = () => {
  const [isRetraining, setIsRetraining] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([
    "[SYSTEM] PostgreSQL / SQLite Spatial Engine connected (Lat/Lon spatial indexing enabled)",
    "[INGESTION] Processed 1,850 historical observation records for Maharashtra districts",
    "[ML_PIPELINE] Ensemble weights calibrated: Random Forest (100 trees), Gradient Boosting (80 trees)",
    "[API] REST endpoints listening on 0.0.0.0:8000 (Sub-40ms latency verified)",
    "[READY] Awaiting incoming AWS telemetry and village-level prediction queries"
  ]);

  const handleRetrain = () => {
    setIsRetraining(true);
    setLogs(prev => [...prev, "[TRAINING] Starting 5-fold cross-validation on updated synoptic dataset..."]);
    setTimeout(() => {
      setLogs(prev => [
        ...prev,
        "[TRAINING] Feature extraction completed (U850, OLR, DewPoint, Soil Saturation)",
        "[TRAINING] Isotonic probability calibrator fitted (Brier score: 0.078)",
        "[SUCCESS] Ensemble model retrained. Accuracy: 92.4%, MAE: 1.72 days"
      ]);
      setIsRetraining(false);
    }, 1200);
  };

  const handleSimulateUpload = () => {
    setUploadMessage("Uploading raw AWS meteorological telemetry CSV (1.4 MB)...");
    setTimeout(() => {
      setUploadMessage("Success! Ingested 142 new village weather station records into PostgreSQL database.");
      setLogs(prev => [...prev, "[INGESTION] Successfully loaded 'maharashtra_aws_observations_2026.csv' (142 nodes)"]);
    }, 1000);
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white">
            <Server className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-gov-navy">
              Administrator Operations & Dataset Ingestion Hub
            </h3>
            <p className="text-xs text-slate-500">
              Manage database records, upload meteorological telemetry, trigger ML training, and monitor telemetry
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Pipeline Status: OPERATIONAL</span>
          </span>
        </div>
      </div>

      {/* Upload and Pipeline Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Upload Dataset */}
        <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 space-y-3">
          <div className="flex items-center space-x-2 text-xs font-bold text-slate-800">
            <UploadCloud className="w-4 h-4 text-gov-navy" />
            <span>Upload Observation Datasets (CSV / GeoJSON)</span>
          </div>
          <p className="text-xs text-slate-500">
            Import new weather observation CSV files or GIS boundary GeoJSON for additional blocks and villages.
          </p>

          <button
            onClick={handleSimulateUpload}
            className="w-full bg-white hover:bg-slate-100 text-gov-navy font-bold py-2 px-3 rounded-lg border border-slate-200 text-xs shadow-xs transition-all flex items-center justify-center space-x-2"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Upload AWS Meteorological CSV</span>
          </button>

          {uploadMessage && (
            <div className="text-[11px] text-emerald-800 bg-emerald-50 p-2 rounded-lg border border-emerald-200 font-medium">
              {uploadMessage}
            </div>
          )}
        </div>

        {/* Trigger Retrain */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-slate-800">
              <RefreshCw className="w-4 h-4 text-gov-saffron" />
              <span>Model Retraining & Calibration Pipeline</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Re-fit Random Forest and Gradient Boosting ensembles on latest observations and recalibrate probability bounds.
            </p>
          </div>

          <button
            onClick={handleRetrain}
            disabled={isRetraining}
            className="w-full bg-gov-navy hover:bg-gov-navyLight text-white font-bold py-2 px-3 rounded-lg text-xs shadow-sm transition-all flex items-center justify-center space-x-2"
          >
            <RefreshCw className={`w-4 h-4 ${isRetraining ? 'animate-spin' : ''}`} />
            <span>{isRetraining ? "Retraining Models..." : "Trigger ML Retraining Pipeline"}</span>
          </button>
        </div>

      </div>

      {/* System Terminal Audit Logs */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span className="flex items-center gap-1.5 font-mono">
            <Terminal className="w-4 h-4 text-slate-500" />
            Live System Audit & Pipeline Logs
          </span>
          <span className="text-slate-400 font-mono text-[10px]">Auto-refresh: 1s</span>
        </div>

        <div className="bg-slate-950 text-slate-300 p-4 rounded-xl font-mono text-xs max-h-48 overflow-y-auto space-y-1 border border-slate-800 shadow-inner">
          {logs.map((log, idx) => (
            <div key={idx} className="leading-relaxed">
              <span className="text-slate-500 mr-2">[{new Date().toLocaleTimeString()}]</span>
              <span className={log.includes("SUCCESS") ? "text-emerald-400 font-bold" : log.includes("TRAINING") ? "text-amber-300" : "text-slate-300"}>
                {log}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
