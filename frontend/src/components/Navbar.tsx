import React from 'react';
import { CloudRain, Bell, Globe, UserCheck, ShieldAlert, Sparkles, Sliders } from 'lucide-react';
import { LanguageType, RoleType } from '../types';
import { getTranslation } from '../i18n/translations';

interface NavbarProps {
  currentLanguage: LanguageType;
  onLanguageChange: (lang: LanguageType) => void;
  currentRole: RoleType;
  onRoleChange: (role: RoleType) => void;
  activeAlertCount: number;
  onOpenAlerts: () => void;
  onOpenPresentation: () => void;
  onOpenExport: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentLanguage,
  onLanguageChange,
  currentRole,
  onRoleChange,
  activeAlertCount,
  onOpenAlerts,
  onOpenPresentation,
  onOpenExport
}) => {
  const t = getTranslation(currentLanguage);

  return (
    <header className="sticky top-0 z-50 shadow-md bg-white">
      {/* Indian National Tricolor Accent Bar */}
      <div className="h-1.5 w-full flex">
        <div className="flex-1 bg-[#ff9933]"></div>
        <div className="flex-1 bg-white"></div>
        <div className="flex-1 bg-[#138808]"></div>
      </div>

      {/* Official Government Header Top Band */}
      <div className="bg-gov-navy text-white px-4 py-2 text-xs flex flex-wrap justify-between items-center border-b border-gov-navyLight">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1 font-semibold tracking-wider uppercase text-slate-200">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping mr-1"></span>
            {t.ministryBadge}
          </div>
          <span className="hidden md:inline text-slate-400">|</span>
          <span className="hidden md:inline bg-gov-saffron/20 text-gov-saffron border border-gov-saffron/40 px-2 py-0.5 rounded font-mono text-[10px] font-bold">
            {t.sihBadge}
          </span>
        </div>

        <div className="flex items-center space-x-3 mt-1 sm:mt-0">
          {/* Demo Data Mode Pill */}
          <div className="flex items-center space-x-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full text-[11px] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            <span>{t.demoDataNotice}</span>
          </div>

          {/* SIH Jury Presentation Button */}
          <button
            onClick={onOpenPresentation}
            className="flex items-center space-x-1 bg-gradient-to-r from-amber-500 to-gov-saffron hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold px-2.5 py-0.5 rounded text-xs shadow transition-all transform active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>SIH Jury Pitch</span>
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo & Portal Identity */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gov-navy to-gov-blue flex items-center justify-center text-white shadow-md border border-gov-accent/30">
              <CloudRain className="w-6 h-6 text-sky-300" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-base sm:text-lg font-bold text-gov-navy leading-tight">
                  {t.portalTitle}
                </h1>
                <span className="hidden lg:inline bg-sky-100 text-sky-800 text-[10px] font-bold px-1.5 py-0.5 rounded">
                  Village Scale (1km)
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                National Meteorological AI Platform & Early Warning Cell
              </p>
            </div>
          </div>

          {/* Right Action Tools: Language, Persona/Role, Alerts */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Language Switcher */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
              <Globe className="w-3.5 h-3.5 text-slate-500 mr-1 ml-1" />
              <button
                onClick={() => onLanguageChange('en')}
                className={`px-2 py-1 rounded font-medium transition-all ${
                  currentLanguage === 'en'
                    ? 'bg-gov-navy text-white shadow-sm font-bold'
                    : 'text-slate-600 hover:text-gov-navy'
                }`}
              >
                English
              </button>
              <button
                onClick={() => onLanguageChange('hi')}
                className={`px-2 py-1 rounded font-medium transition-all ${
                  currentLanguage === 'hi'
                    ? 'bg-gov-navy text-white shadow-sm font-bold'
                    : 'text-slate-600 hover:text-gov-navy'
                }`}
              >
                हिंदी
              </button>
              <button
                onClick={() => onLanguageChange('mr')}
                className={`px-2 py-1 rounded font-medium transition-all ${
                  currentLanguage === 'mr'
                    ? 'bg-gov-navy text-white shadow-sm font-bold'
                    : 'text-slate-600 hover:text-gov-navy'
                }`}
              >
                मराठी
              </button>
            </div>

            {/* Persona / Role Selector */}
            <div className="hidden md:flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
              <UserCheck className="w-3.5 h-3.5 text-slate-500 mr-1 ml-1" />
              <button
                onClick={() => onRoleChange('FARMER')}
                className={`px-2.5 py-1 rounded transition-all ${
                  currentRole === 'FARMER'
                    ? 'bg-emerald-700 text-white font-bold shadow-sm'
                    : 'text-slate-600 hover:text-emerald-800'
                }`}
              >
                {t.roleFarmer}
              </button>
              <button
                onClick={() => onRoleChange('OFFICER')}
                className={`px-2.5 py-1 rounded transition-all ${
                  currentRole === 'OFFICER'
                    ? 'bg-gov-navy text-white font-bold shadow-sm'
                    : 'text-slate-600 hover:text-gov-navy'
                }`}
              >
                {t.roleOfficer}
              </button>
              <button
                onClick={() => onRoleChange('ADMIN')}
                className={`px-2.5 py-1 rounded transition-all ${
                  currentRole === 'ADMIN'
                    ? 'bg-slate-800 text-white font-bold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.roleAdmin}
              </button>
            </div>

            {/* Alert Bell */}
            <button
              onClick={onOpenAlerts}
              className="relative p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-all active:scale-95"
              title="Active Alerts"
            >
              <Bell className="w-4 h-4 text-gov-navy" />
              {activeAlertCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                  {activeAlertCount}
                </span>
              )}
            </button>

            {/* Export Bulletin Button */}
            <button
              onClick={onOpenExport}
              className="hidden sm:flex items-center space-x-1 bg-gov-navy hover:bg-gov-navyLight text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all"
            >
              <span>{t.navExport}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
