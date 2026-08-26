import React from 'react';
import { HelpCircle, CheckCircle, TrendingUp, Info, BarChart2 } from 'lucide-react';
import { FeatureAttribution, LanguageType } from '../types';
import { getTranslation } from '../i18n/translations';

interface ExplainabilityPanelProps {
  attributions: FeatureAttribution[];
  currentLanguage: LanguageType;
}

export const ExplainabilityPanel: React.FC<ExplainabilityPanelProps> = ({
  attributions,
  currentLanguage
}) => {
  const t = getTranslation(currentLanguage);

  if (!attributions || attributions.length === 0) return null;

  const getDescription = (attr: FeatureAttribution) => {
    if (currentLanguage === 'mr' && attr.description_mr) return attr.description_mr;
    if (currentLanguage === 'hi' && attr.description_hi) return attr.description_hi;
    return attr.description;
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-gov-navy/10 flex items-center justify-center text-gov-navy">
            <BarChart2 className="w-4 h-4 text-gov-navy" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {t.xaiTitle}
            </h3>
            <p className="text-xs text-slate-500">
              {t.xaiSubtitle}
            </p>
          </div>
        </div>

        <span className="text-[11px] bg-slate-100 text-slate-700 px-2 py-1 rounded-md font-mono font-bold">
          SHAP / Physics Attribution
        </span>
      </div>

      {/* Feature Attribution Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {attributions.map((attr, idx) => {
          const weightPct = Math.round(attr.contribution_score * 100);
          const isPositive = attr.direction === 'positive';

          return (
            <div
              key={idx}
              className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-white hover:border-slate-200 transition-all space-y-2"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    {attr.feature_name}
                  </h4>
                  <div className="flex items-center space-x-2 text-[11px] text-slate-500 mt-0.5">
                    <span>Measured: <strong className="text-slate-800 font-mono">{attr.measured_value}</strong></span>
                    <span>•</span>
                    <span>Threshold: <span className="font-mono text-slate-600">{attr.favorable_threshold}</span></span>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-black ${
                    isPositive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {isPositive ? `+${weightPct}%` : `-${weightPct}%`}
                  </span>
                  <div className="text-[10px] text-slate-400 mt-0.5">Contribution</div>
                </div>
              </div>

              {/* Progress Weight Bar */}
              <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    isPositive ? 'bg-emerald-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(100, weightPct * 2.5)}%` }}
                ></div>
              </div>

              {/* Localized Plain Text Explanation */}
              <p className="text-[11px] text-slate-600 font-medium leading-relaxed bg-white p-2 rounded-lg border border-slate-100">
                "{getDescription(attr)}"
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
