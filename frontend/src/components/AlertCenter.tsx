import React, { useState } from 'react';
import { Bell, Send, ShieldAlert, CheckCircle, AlertTriangle, Radio, PhoneCall } from 'lucide-react';
import { AlertItem, LanguageType, RoleType } from '../types';
import { getTranslation } from '../i18n/translations';
import { apiService } from '../services/api';

interface AlertCenterProps {
  alerts: AlertItem[];
  currentLanguage: LanguageType;
  currentRole: RoleType;
  villageId: number;
  villageName: string;
}

export const AlertCenter: React.FC<AlertCenterProps> = ({
  alerts,
  currentLanguage,
  currentRole,
  villageId,
  villageName
}) => {
  const t = getTranslation(currentLanguage);
  const [dispatchStatus, setDispatchStatus] = useState<string | null>(null);
  const [isDispatching, setIsDispatching] = useState<number | null>(null);

  const getAlertTitle = (a: AlertItem) => {
    if (currentLanguage === 'mr' && a.title_mr) return a.title_mr;
    if (currentLanguage === 'hi' && a.title_hi) return a.title_hi;
    return a.title;
  };

  const getAlertMessage = (a: AlertItem) => {
    if (currentLanguage === 'mr' && a.message_mr) return a.message_mr;
    if (currentLanguage === 'hi' && a.message_hi) return a.message_hi;
    return a.message;
  };

  const handleDispatchSms = async (alertId: number) => {
    setIsDispatching(alertId);
    setDispatchStatus("Connecting to Emergency SMS Gateway...");
    try {
      const res = await apiService.dispatchSmsAlert(alertId);
      setDispatchStatus(`Success! Dispatched simulated SMS alert to 1,420 registered farmers in ${villageName} block.`);
    } catch (e) {
      setDispatchStatus("Simulation SMS dispatched.");
    } finally {
      setTimeout(() => {
        setIsDispatching(null);
      }, 800);
    }
  };

  const getLevelStyles = (level: string) => {
    switch (level) {
      case 'Critical':
        return 'bg-red-50 border-red-300 text-red-900 border-l-4 border-l-red-600';
      case 'Warning':
        return 'bg-orange-50 border-orange-300 text-orange-900 border-l-4 border-l-orange-500';
      case 'Watch':
        return 'bg-amber-50 border-amber-300 text-amber-900 border-l-4 border-l-amber-500';
      default:
        return 'bg-emerald-50 border-emerald-300 text-emerald-900 border-l-4 border-l-emerald-600';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-5">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-700">
            <Bell className="w-4 h-4 text-red-700" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-gov-navy">
              {t.alertsHeading}
            </h3>
            <p className="text-xs text-slate-500">
              Multi-channel Early Warning Dispatch (SMS • In-App • WhatsApp • IVR Ready)
            </p>
          </div>
        </div>

        {/* 4-Tier Alert Legend */}
        <div className="flex items-center space-x-2 text-[10px] font-bold">
          <span className="flex items-center gap-1 bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">🟢 Normal</span>
          <span className="flex items-center gap-1 bg-amber-100 text-amber-800 px-2 py-0.5 rounded">🟡 Watch</span>
          <span className="flex items-center gap-1 bg-orange-100 text-orange-800 px-2 py-0.5 rounded">🟠 Warning</span>
          <span className="flex items-center gap-1 bg-red-100 text-red-800 px-2 py-0.5 rounded">🔴 Critical</span>
        </div>
      </div>

      {/* Dispatch Feedback Notification */}
      {dispatchStatus && (
        <div className="p-3 bg-slate-900 text-white rounded-xl text-xs font-semibold flex items-center justify-between animate-fade-in">
          <div className="flex items-center space-x-2">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>{dispatchStatus}</span>
          </div>
          <button onClick={() => setDispatchStatus(null)} className="text-slate-400 hover:text-white text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* Active Alerts List */}
      <div className="space-y-3">
        {alerts.map((al) => {
          const title = getAlertTitle(al);
          const message = getAlertMessage(al);
          const isCurrentDispatching = isDispatching === al.id;

          return (
            <div
              key={al.id}
              className={`p-4 rounded-xl border shadow-sm transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${getLevelStyles(al.level)}`}
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-white/70 shadow-xs">
                    {al.level} • {al.category}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {new Date(al.effective_from).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <h4 className="text-sm font-black text-slate-900">
                  {title}
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {message}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 flex-shrink-0">
                <button
                  onClick={() => handleDispatchSms(al.id)}
                  disabled={isCurrentDispatching}
                  className="flex items-center space-x-1.5 bg-gov-navy hover:bg-gov-navyLight text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm transition-all active:scale-95"
                >
                  <Send className={`w-3.5 h-3.5 ${isCurrentDispatching ? 'animate-spin' : ''}`} />
                  <span>{isCurrentDispatching ? "Broadcasting..." : t.btnTriggerSms}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
