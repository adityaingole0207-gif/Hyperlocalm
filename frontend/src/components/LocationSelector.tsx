import React, { useState } from 'react';
import { MapPin, Search, Crosshair, ChevronDown, Check } from 'lucide-react';
import { StateLocation, District, Block, Village, LanguageType } from '../types';
import { getTranslation } from '../i18n/translations';

interface LocationSelectorProps {
  locations: StateLocation[];
  selectedDistrict: District | null;
  selectedBlock: Block | null;
  selectedVillage: Village | null;
  onSelectDistrict: (d: District) => void;
  onSelectBlock: (b: Block) => void;
  onSelectVillage: (v: Village) => void;
  currentLanguage: LanguageType;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  locations,
  selectedDistrict,
  selectedBlock,
  selectedVillage,
  onSelectDistrict,
  onSelectBlock,
  onSelectVillage,
  currentLanguage
}) => {
  const t = getTranslation(currentLanguage);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDetectingGps, setIsDetectingGps] = useState(false);

  const currentState = locations[0] || null;
  const districts = currentState?.districts || [];
  const blocks = selectedDistrict?.blocks || [];
  const villages = selectedBlock?.villages || [];

  // Local search helper
  const filteredVillages = searchQuery.trim().length >= 2
    ? districts.flatMap(d => d.blocks.flatMap(b => b.villages.map(v => ({ v, b, d })))).filter(item => {
        const q = searchQuery.toLowerCase();
        return (
          item.v.name.toLowerCase().includes(q) ||
          (item.v.name_hi && item.v.name_hi.includes(q)) ||
          (item.v.name_mr && item.v.name_mr.includes(q)) ||
          (item.v.pincode && item.v.pincode.includes(q)) ||
          item.b.name.toLowerCase().includes(q) ||
          item.d.name.toLowerCase().includes(q)
        );
      })
    : [];

  const handleSimulateGps = () => {
    setIsDetectingGps(true);
    setTimeout(() => {
      // Simulate finding Wagholi, Pune
      const pune = districts.find(d => d.name === "Pune");
      if (pune) {
        onSelectDistrict(pune);
        const haveli = pune.blocks.find(b => b.name === "Haveli");
        if (haveli) {
          onSelectBlock(haveli);
          const wagholi = haveli.villages.find(v => v.name === "Wagholi");
          if (wagholi) {
            onSelectVillage(wagholi);
          }
        }
      }
      setIsDetectingGps(false);
    }, 600);
  };

  const getVillageDisplayName = (v: Village) => {
    if (currentLanguage === 'mr' && v.name_mr) return v.name_mr;
    if (currentLanguage === 'hi' && v.name_hi) return v.name_hi;
    return v.name;
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-gov-navy/10 flex items-center justify-center text-gov-navy">
            <MapPin className="w-4 h-4 text-gov-navy" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Hyperlocal Location Selection
            </h2>
            <p className="text-xs text-slate-500">
              Drill down: State → District → Block → Village scale (1 km)
            </p>
          </div>
        </div>

        {/* GPS Detect Button & Search Box */}
        <div className="flex items-center space-x-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search village, block, pincode..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-gov-navy/20 focus:border-gov-navy"
            />
            {filteredVillages.length > 0 && (
              <div className="absolute left-0 right-0 top-9 bg-white border border-slate-200 rounded-xl shadow-xl z-50 max-h-56 overflow-y-auto p-1 text-xs">
                {filteredVillages.slice(0, 8).map(({ v, b, d }) => (
                  <button
                    key={v.id}
                    onClick={() => {
                      onSelectDistrict(d);
                      onSelectBlock(b);
                      onSelectVillage(v);
                      setSearchQuery('');
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-slate-900">{getVillageDisplayName(v)}</span>
                      <span className="text-[10px] text-slate-400 ml-2">({b.name}, {d.name})</span>
                    </div>
                    {v.pincode && (
                      <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-mono text-slate-600">
                        {v.pincode}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleSimulateGps}
            disabled={isDetectingGps}
            className="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 transition-all active:scale-95"
            title="Auto-detect closest meteorological village"
          >
            <Crosshair className={`w-3.5 h-3.5 text-gov-saffron ${isDetectingGps ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isDetectingGps ? "Locating..." : t.btnDetectGps}</span>
          </button>
        </div>
      </div>

      {/* 4 Cascading Dropdowns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4">
        {/* 1. State */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
            State
          </label>
          <div className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 flex items-center justify-between">
            <span>{currentState?.name || "Maharashtra"}</span>
            <span className="text-[10px] bg-gov-navy text-white px-1.5 py-0.5 rounded font-mono">MH</span>
          </div>
        </div>

        {/* 2. District */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
            District
          </label>
          <div className="relative">
            <select
              value={selectedDistrict?.id || ''}
              onChange={(e) => {
                const dist = districts.find(d => d.id === Number(e.target.value));
                if (dist) onSelectDistrict(dist);
              }}
              className="w-full appearance-none px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-gov-navy/20 focus:border-gov-navy cursor-pointer pr-8"
            >
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.normal_onset_date_str})
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
          </div>
        </div>

        {/* 3. Block */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
            Block / Taluka
          </label>
          <div className="relative">
            <select
              value={selectedBlock?.id || ''}
              onChange={(e) => {
                const blk = blocks.find(b => b.id === Number(e.target.value));
                if (blk) onSelectBlock(blk);
              }}
              className="w-full appearance-none px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-gov-navy/20 focus:border-gov-navy cursor-pointer pr-8"
            >
              {blocks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.elevation_m}m)
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
          </div>
        </div>

        {/* 4. Village */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
            Village / Gram Panchayat
          </label>
          <div className="relative">
            <select
              value={selectedVillage?.id || ''}
              onChange={(e) => {
                const vil = villages.find(v => v.id === Number(e.target.value));
                if (vil) onSelectVillage(vil);
              }}
              className="w-full appearance-none px-3 py-2 bg-white border-2 border-gov-navy/40 bg-sky-50/40 rounded-xl text-xs font-bold text-gov-navy focus:outline-none focus:ring-2 focus:ring-gov-navy/20 focus:border-gov-navy cursor-pointer pr-8"
            >
              {villages.map((v) => (
                <option key={v.id} value={v.id}>
                  {getVillageDisplayName(v)} {v.pincode ? `(${v.pincode})` : ''}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-gov-navy absolute right-2.5 top-2.5 pointer-events-none" />
          </div>
        </div>
      </div>
    </div>
  );
};
