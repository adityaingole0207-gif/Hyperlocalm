import React from 'react';
import { CloudRain, Phone, ExternalLink, ShieldCheck, Heart } from 'lucide-react';
import { LanguageType } from '../types';
import { getTranslation } from '../i18n/translations';

interface FooterProps {
  currentLanguage: LanguageType;
}

export const Footer: React.FC<FooterProps> = ({ currentLanguage }) => {
  const t = getTranslation(currentLanguage);

  return (
    <footer className="bg-gov-navy text-white mt-12 border-t border-gov-navyLight">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-xs">
          
          {/* Col 1: Platform Info */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-300">
                <CloudRain className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-sm text-white">
                {t.portalTitle}
              </span>
            </div>
            <p className="text-slate-300 leading-relaxed max-w-md">
              Developed for Smart India Hackathon (SIH 2026) under Ministry of Earth Sciences (MoES). Combines physics-guided synoptic meteorology with calibrated machine learning to deliver village-scale monsoon onset dates, dry-spell break predictions, and localized agricultural advisories.
            </p>
            <div className="flex items-center space-x-3 text-[11px] text-slate-400 font-mono">
              <span>MoES Problem Statement SIH26086</span>
              <span>•</span>
              <span>Village Resolution (1 km)</span>
            </div>
          </div>

          {/* Col 2: Emergency Helplines */}
          <div className="space-y-2">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">
              Farmer & Disaster Helplines
            </h4>
            <ul className="space-y-1.5 text-slate-300">
              <li className="flex items-center space-x-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>Kisan Call Centre: <strong>1800-180-1551</strong></span>
              </li>
              <li className="flex items-center space-x-1.5">
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <span>Disaster Management: <strong>1070 / 1077</strong></span>
              </li>
              <li>IMD Agromet Advisory: <strong>1800-22-0055</strong></li>
              <li>State Krishi Sahayak: <strong>14417</strong></li>
            </ul>
          </div>

          {/* Col 3: Meteorological Standards */}
          <div className="space-y-2">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">
              Scientific Compliance
            </h4>
            <ul className="space-y-1 text-slate-300 text-[11px]">
              <li>• IMD Monsoon Onset Criteria (2006/2020)</li>
              <li>• 850 hPa Arabian Sea Westerly Kinetic Energy</li>
              <li>• Outgoing Longwave Radiation (OLR &le; 200 W/m²)</li>
              <li>• Isotonic Brier Score Calibration</li>
              <li>• PostGIS High-Resolution Spatial Grid</li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-6 mt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400">
          <div>
            &copy; 2026 Ministry of Earth Sciences (MoES), Government of India. All rights reserved.
          </div>
          <div className="flex items-center space-x-1 mt-2 sm:mt-0">
            <span>Built for SIH 2026 with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-current inline" />
            <span>by Team SIH26086</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
