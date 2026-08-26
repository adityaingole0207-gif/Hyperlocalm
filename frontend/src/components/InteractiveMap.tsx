import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip, LayersControl, GeoJSON, useMap } from 'react-leaflet';
import { Layers, MapPin, Activity, Droplets, AlertTriangle, Info, Eye, Sparkles } from 'lucide-react';
import { MapFeatureProperties, LanguageType } from '../types';
import { getTranslation } from '../i18n/translations';

interface InteractiveMapProps {
  mapLayersData: any;
  selectedVillageId: number;
  onSelectVillageById: (id: number) => void;
  currentLanguage: LanguageType;
}

// Helper to recenter map when selected village changes
const MapRecenter: React.FC<{ lat: number; lng: number }> = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], 8, { animate: true });
  }, [lat, lng, map]);
  return null;
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  mapLayersData,
  selectedVillageId,
  onSelectVillageById,
  currentLanguage
}) => {
  const t = getTranslation(currentLanguage);
  const [activeLayer, setActiveLayer] = useState<'onset' | 'break' | 'rainfall' | 'anomaly'>('onset');

  const features: any[] = mapLayersData?.features || [];

  // Find center coordinates from selected village or default to Maharashtra center
  const selectedFeature = features.find(f => f.properties.village_id === selectedVillageId);
  const centerLat = selectedFeature ? selectedFeature.geometry.coordinates[1] : 19.5;
  const centerLng = selectedFeature ? selectedFeature.geometry.coordinates[0] : 75.5;

  const getColorForOnset = (prob: number) => {
    if (prob >= 0.90) return '#047857'; // Deep emerald
    if (prob >= 0.80) return '#10b981'; // Emerald
    if (prob >= 0.70) return '#0284c7'; // Sky blue
    if (prob >= 0.50) return '#f59e0b'; // Amber
    return '#ef4444'; // Red
  };

  const getColorForBreak = (prob: number) => {
    if (prob >= 0.60) return '#dc2626'; // High break warning (Red)
    if (prob >= 0.40) return '#ea580c'; // Moderate break (Orange)
    if (prob >= 0.25) return '#f59e0b'; // Amber
    return '#10b981'; // Low risk (Green)
  };

  const getColorForRainfall = (rain: number) => {
    if (rain >= 200) return '#1e1b4b'; // Intense Navy
    if (rain >= 150) return '#1d4ed8'; // Blue
    if (rain >= 100) return '#0284c7'; // Sky Blue
    if (rain >= 60) return '#38bdf8';  // Light Sky
    return '#bae6fd';
  };

  const getColorForAnomaly = (anomaly: number) => {
    if (anomaly >= 20) return '#059669'; // Excess (Green)
    if (anomaly >= -19) return '#0284c7'; // Normal (Blue)
    return '#e11d48'; // Deficient (Red)
  };

  const getMarkerColor = (props: MapFeatureProperties) => {
    switch (activeLayer) {
      case 'onset':
        return getColorForOnset(props.onset_probability);
      case 'break':
        return getColorForBreak(props.break_probability);
      case 'rainfall':
        return getColorForRainfall(props.expected_7day_rainfall_mm);
      case 'anomaly':
        return getColorForAnomaly(props.rainfall_anomaly_pct);
      default:
        return '#0284c7';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
      
      {/* Map Header & Layer Controller */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gov-navy/10 flex items-center justify-center text-gov-navy">
              <Layers className="w-4 h-4 text-gov-navy" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Hyperlocal GIS Meteorological Map
              </h2>
              <p className="text-xs text-slate-500">
                Leaflet OpenStreetMap engine with village-scale observation nodes
              </p>
            </div>
          </div>
        </div>

        {/* Layer Selector Buttons */}
        <div className="flex flex-wrap items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
          <button
            onClick={() => setActiveLayer('onset')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeLayer === 'onset'
                ? 'bg-gov-navy text-white shadow-sm'
                : 'text-slate-600 hover:text-gov-navy'
            }`}
          >
            Onset Probability
          </button>
          <button
            onClick={() => setActiveLayer('break')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeLayer === 'break'
                ? 'bg-gov-navy text-white shadow-sm'
                : 'text-slate-600 hover:text-gov-navy'
            }`}
          >
            Monsoon Break Risk
          </button>
          <button
            onClick={() => setActiveLayer('rainfall')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeLayer === 'rainfall'
                ? 'bg-gov-navy text-white shadow-sm'
                : 'text-slate-600 hover:text-gov-navy'
            }`}
          >
            7-Day Rainfall
          </button>
          <button
            onClick={() => setActiveLayer('anomaly')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeLayer === 'anomaly'
                ? 'bg-gov-navy text-white shadow-sm'
                : 'text-slate-600 hover:text-gov-navy'
            }`}
          >
            Rainfall Anomaly
          </button>
        </div>
      </div>

      {/* Leaflet Map Canvas Container */}
      <div className="relative h-[480px] w-full rounded-xl overflow-hidden border border-slate-200 shadow-inner">
        <MapContainer
          center={[centerLat, centerLng]}
          zoom={7}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          <MapRecenter lat={centerLat} lng={centerLng} />

          {/* Clean Light OSM Tiles */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | MoES AI'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Render Hyperlocal Village Circle Markers */}
          {features.map((feature, idx) => {
            const props: MapFeatureProperties = feature.properties;
            const [lng, lat] = feature.geometry.coordinates;
            const isSelected = props.village_id === selectedVillageId;
            const color = getMarkerColor(props);

            return (
              <CircleMarker
                key={props.village_id || idx}
                center={[lat, lng]}
                radius={isSelected ? 14 : 9}
                pathOptions={{
                  fillColor: color,
                  fillOpacity: isSelected ? 0.95 : 0.80,
                  color: isSelected ? '#ffffff' : '#0f172a',
                  weight: isSelected ? 3 : 1.5
                }}
                eventHandlers={{
                  click: () => onSelectVillageById(props.village_id)
                }}
              >
                <Tooltip direction="top" offset={[0, -10]} opacity={0.95}>
                  <div className="text-xs p-1">
                    <div className="font-extrabold text-gov-navy">
                      {currentLanguage === 'mr' && props.village_name_mr ? props.village_name_mr : props.village_name}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {props.block_name}, {props.district_name}
                    </div>
                    <div className="mt-1 font-bold text-emerald-700">
                      Onset: {props.onset_probability_pct}% | Break: {props.break_probability_pct}%
                    </div>
                  </div>
                </Tooltip>

                <Popup>
                  <div className="p-2 space-y-2 text-xs min-w-[200px]">
                    <div className="border-b pb-1.5">
                      <h4 className="font-extrabold text-sm text-gov-navy">
                        {props.village_name} Village
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        {props.block_name} Block, {props.district_name}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                      <div>
                        <span className="text-slate-400">Predicted Onset:</span>
                        <p className="font-bold text-slate-800">{props.predicted_onset_window}</p>
                      </div>
                      <div>
                        <span className="text-slate-400">Onset Prob:</span>
                        <p className="font-bold text-emerald-700">{props.onset_probability_pct}%</p>
                      </div>
                      <div>
                        <span className="text-slate-400">7-Day Rain:</span>
                        <p className="font-bold text-sky-700">{props.expected_7day_rainfall_mm} mm</p>
                      </div>
                      <div>
                        <span className="text-slate-400">Break Risk:</span>
                        <p className="font-bold text-amber-700">{props.break_probability_pct}% ({props.break_severity})</p>
                      </div>
                    </div>

                    <button
                      onClick={() => onSelectVillageById(props.village_id)}
                      className="w-full mt-2 bg-gov-navy hover:bg-gov-navyLight text-white py-1.5 rounded-lg text-xs font-bold transition-all"
                    >
                      Inspect Full Village Analysis
                    </button>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>

        {/* Floating Map Legend Overlay */}
        <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-md p-3 rounded-xl shadow-xl border border-slate-200 z-[1000] text-xs max-w-xs">
          <div className="font-bold text-slate-900 mb-1.5 flex items-center justify-between">
            <span className="uppercase text-[10px] tracking-wider text-slate-500">
              Active Layer: {activeLayer.toUpperCase()}
            </span>
          </div>

          {activeLayer === 'onset' && (
            <div className="space-y-1 text-[11px]">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#047857]"></span>
                <span>&ge; 90% (Imminent Onset)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#10b981]"></span>
                <span>80% - 89% (High Probability)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#0284c7]"></span>
                <span>70% - 79% (Moderate Surge)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#ef4444]"></span>
                <span>&lt; 50% (Delayed / Weak)</span>
              </div>
            </div>
          )}

          {activeLayer === 'break' && (
            <div className="space-y-1 text-[11px]">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#dc2626]"></span>
                <span>&ge; 60% (Severe Break Warning)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#ea580c]"></span>
                <span>40% - 59% (Moderate Break Risk)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#10b981]"></span>
                <span>&lt; 25% (Normal Active Monsoon)</span>
              </div>
            </div>
          )}

          {activeLayer === 'rainfall' && (
            <div className="space-y-1 text-[11px]">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#1e1b4b]"></span>
                <span>&ge; 200 mm (Extremely Heavy)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#0284c7]"></span>
                <span>100 - 199 mm (Heavy Active)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#bae6fd]"></span>
                <span>&lt; 60 mm (Light/Scattered)</span>
              </div>
            </div>
          )}

          {activeLayer === 'anomaly' && (
            <div className="space-y-1 text-[11px]">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#059669]"></span>
                <span>&ge; +20% (Excess vs LPA)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#0284c7]"></span>
                <span>-19% to +19% (Normal LPA)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#e11d48]"></span>
                <span>&le; -20% (Deficient)</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
