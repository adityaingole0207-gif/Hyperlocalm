import React, { useState, useEffect } from 'react';
import {
  StateLocation, District, Block, Village,
  WeatherObservation, PredictionData, AlertItem,
  FarmerAdvisoryItem, HistoricalRecord, ModelMetricItem,
  LanguageType, RoleType
} from './types';
import { apiService } from './services/api';
import { getTranslation } from './i18n/translations';

// Components
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { LocationSelector } from './components/LocationSelector';
import { DashboardCards } from './components/DashboardCards';
import { InteractiveMap } from './components/InteractiveMap';
import { PredictionRunner } from './components/PredictionRunner';
import { ExplainabilityPanel } from './components/ExplainabilityPanel';
import { OnsetAnalysisSection } from './components/OnsetAnalysisSection';
import { BreakAnalysisSection } from './components/BreakAnalysisSection';
import { FarmerAdvisorySection } from './components/FarmerAdvisorySection';
import { AlertCenter } from './components/AlertCenter';
import { HistoricalAnalytics } from './components/HistoricalAnalytics';
import { ModelAccuracyDashboard } from './components/ModelAccuracyDashboard';
import { SihPresentationMode } from './components/SihPresentationMode';
import { ReportExportModal } from './components/ReportExportModal';
import { AdminDatasetPanel } from './components/AdminDatasetPanel';
import { Footer } from './components/Footer';

// Icons for Navigation Tabs
import {
  LayoutDashboard, Map, Calendar, AlertTriangle, Droplets,
  Sprout, Bell, History, Cpu, Server, Sparkles, FileText
} from 'lucide-react';

export function App() {
  // Global State
  const [currentLanguage, setCurrentLanguage] = useState<LanguageType>('en');
  const [currentRole, setCurrentRole] = useState<RoleType>('FARMER');
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Location Hierarchy
  const [locations, setLocations] = useState<StateLocation[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);
  const [selectedVillage, setSelectedVillage] = useState<Village | null>(null);

  // Meteorological & Prediction Data
  const [weather, setWeather] = useState<WeatherObservation | null>(null);
  const [prediction, setPrediction] = useState<PredictionData | null>(null);
  const [mapLayersData, setMapLayersData] = useState<any>(null);
  const [onsetDetails, setOnsetDetails] = useState<any>(null);
  const [breakDetails, setBreakDetails] = useState<any>(null);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [advisories, setAdvisories] = useState<FarmerAdvisoryItem[]>([]);
  const [historicalData, setHistoricalData] = useState<HistoricalRecord[]>([]);
  const [modelMetrics, setModelMetrics] = useState<ModelMetricItem[]>([]);
  const [benchmarks, setBenchmarks] = useState<any>(null);

  // UI Modals & Loading
  const [isPredicting, setIsPredicting] = useState(false);
  const [showPresentation, setShowPresentation] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  const t = getTranslation(currentLanguage);

  // 1. Initial Load: Hierarchy & Global Map Layers
  useEffect(() => {
    async function initData() {
      const locs = await apiService.getLocationHierarchy();
      setLocations(locs);

      if (locs.length > 0 && locs[0].districts.length > 0) {
        const defaultDist = locs[0].districts[0]; // Pune
        setSelectedDistrict(defaultDist);
        if (defaultDist.blocks.length > 0) {
          const defaultBlk = defaultDist.blocks[0]; // Haveli
          setSelectedBlock(defaultBlk);
          if (defaultBlk.villages.length > 0) {
            setSelectedVillage(defaultBlk.villages[0]); // Wagholi
          }
        }
      }

      const mapData = await apiService.getMapLayers();
      setMapLayersData(mapData);

      const metrics = await apiService.getModelMetrics();
      setModelMetrics(metrics);

      const bench = await apiService.getDetailedBenchmarks();
      setBenchmarks(bench);
    }
    initData();
  }, []);

  // 2. Fetch Village-Specific Meteorological Data when selected village changes
  useEffect(() => {
    if (!selectedVillage) return;

    async function loadVillageData() {
      const vId = selectedVillage.id;
      const [w, p, o, b, a, adv, h] = await Promise.all([
        apiService.getWeather(vId),
        apiService.getPrediction(vId),
        apiService.getOnsetDetails(vId),
        apiService.getMonsoonBreakDetails(vId),
        apiService.getAlerts(vId),
        apiService.getAdvisories(vId),
        apiService.getHistorical(vId)
      ]);

      setWeather(w);
      setPrediction(p);
      setOnsetDetails(o);
      setBreakDetails(b);
      setAlerts(a);
      setAdvisories(adv);
      setHistoricalData(h);
    }

    loadVillageData();
  }, [selectedVillage]);

  // Handle Location Cascade Changes
  const handleSelectDistrict = (dist: District) => {
    setSelectedDistrict(dist);
    if (dist.blocks.length > 0) {
      setSelectedBlock(dist.blocks[0]);
      if (dist.blocks[0].villages.length > 0) {
        setSelectedVillage(dist.blocks[0].villages[0]);
      }
    }
  };

  const handleSelectBlock = (blk: Block) => {
    setSelectedBlock(blk);
    if (blk.villages.length > 0) {
      setSelectedVillage(blk.villages[0]);
    }
  };

  const handleSelectVillage = (vil: Village) => {
    setSelectedVillage(vil);
  };

  const handleSelectVillageById = (villageId: number) => {
    if (!locations.length) return;
    for (const dist of locations[0].districts) {
      for (const blk of dist.blocks) {
        const found = blk.villages.find(v => v.id === villageId);
        if (found) {
          setSelectedDistrict(dist);
          setSelectedBlock(blk);
          setSelectedVillage(found);
          break;
        }
      }
    }
  };

  // Run AI Prediction
  const handleRunPrediction = async (
    surge: boolean = false,
    customParams?: { u850?: number; olr?: number; hum?: number }
  ) => {
    if (!selectedVillage) return;
    setIsPredicting(true);

    try {
      const newPred = await apiService.runPrediction(selectedVillage.id, surge, customParams);
      setPrediction(newPred);

      const [o, b, a, adv] = await Promise.all([
        apiService.getOnsetDetails(selectedVillage.id),
        apiService.getMonsoonBreakDetails(selectedVillage.id),
        apiService.getAlerts(selectedVillage.id),
        apiService.getAdvisories(selectedVillage.id)
      ]);
      setOnsetDetails(o);
      setBreakDetails(b);
      setAlerts(a);
      setAdvisories(adv);

      // Refresh map layers
      const updatedMap = await apiService.getMapLayers();
      setMapLayersData(updatedMap);
    } catch (e) {
      console.error(e);
    } finally {
      setIsPredicting(false);
    }
  };

  // Navigation Items
  const navTabs = [
    { id: 'dashboard', label: t.navDashboard, icon: LayoutDashboard },
    { id: 'map', label: t.navMap, icon: Map },
    { id: 'onset', label: t.navOnset, icon: Calendar },
    { id: 'break', label: t.navBreak, icon: AlertTriangle },
    { id: 'advisory', label: t.navAdvisory, icon: Sprout },
    { id: 'alerts', label: t.navAlerts, icon: Bell, badge: alerts.length },
    { id: 'analytics', label: t.navAnalytics, icon: History },
    { id: 'accuracy', label: t.navAccuracy, icon: Cpu },
    ...(currentRole === 'ADMIN' ? [{ id: 'admin', label: 'Admin Ops', icon: Server }] : [])
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      
      {/* 1. Government Header & Main Navbar */}
      <Navbar
        currentLanguage={currentLanguage}
        onLanguageChange={setCurrentLanguage}
        currentRole={currentRole}
        onRoleChange={(role) => {
          setCurrentRole(role);
          if (role === 'FARMER') setActiveTab('dashboard');
          if (role === 'OFFICER') setActiveTab('map');
          if (role === 'ADMIN') setActiveTab('admin');
        }}
        activeAlertCount={alerts.length}
        onOpenAlerts={() => setActiveTab('alerts')}
        onOpenPresentation={() => setShowPresentation(true)}
        onOpenExport={() => setShowExportModal(true)}
      />

      {/* 2. Hero Section */}
      <HeroSection
        currentLanguage={currentLanguage}
        onTriggerPrediction={() => handleRunPrediction(false)}
        onScrollToMap={() => setActiveTab('map')}
        onOpenPresentation={() => setShowPresentation(true)}
        isPredicting={isPredicting}
      />

      {/* 3. Navigation Tab Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2 scrollbar-none">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-gov-navy text-white shadow-sm'
                      : 'text-slate-600 hover:text-gov-navy hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Main Page Body Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Global Location Selector for all views */}
        <LocationSelector
          locations={locations}
          selectedDistrict={selectedDistrict}
          selectedBlock={selectedBlock}
          selectedVillage={selectedVillage}
          onSelectDistrict={handleSelectDistrict}
          onSelectBlock={handleSelectBlock}
          onSelectVillage={handleSelectVillage}
          currentLanguage={currentLanguage}
        />

        {/* Tab 1: Main Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <DashboardCards
              prediction={prediction}
              weather={weather}
              currentLanguage={currentLanguage}
              onOpenOnsetDetail={() => setActiveTab('onset')}
              onOpenBreakDetail={() => setActiveTab('break')}
            />

            <PredictionRunner
              villageName={selectedVillage?.name || "Selected Village"}
              isPredicting={isPredicting}
              onExecutePrediction={handleRunPrediction}
              currentLanguage={currentLanguage}
            />

            {prediction && (
              <ExplainabilityPanel
                attributions={prediction.feature_attributions}
                currentLanguage={currentLanguage}
              />
            )}

            <FarmerAdvisorySection
              advisories={advisories}
              currentLanguage={currentLanguage}
              villageName={selectedVillage?.name || ""}
            />
          </div>
        )}

        {/* Tab 2: Hyperlocal GIS Map */}
        {activeTab === 'map' && (
          <div className="space-y-6">
            <InteractiveMap
              mapLayersData={mapLayersData}
              selectedVillageId={selectedVillage?.id || 1}
              onSelectVillageById={handleSelectVillageById}
              currentLanguage={currentLanguage}
            />

            <DashboardCards
              prediction={prediction}
              weather={weather}
              currentLanguage={currentLanguage}
              onOpenOnsetDetail={() => setActiveTab('onset')}
              onOpenBreakDetail={() => setActiveTab('break')}
            />
          </div>
        )}

        {/* Tab 3: Monsoon Onset Analysis */}
        {activeTab === 'onset' && (
          <div className="space-y-6">
            <OnsetAnalysisSection
              onsetDetails={onsetDetails}
              currentLanguage={currentLanguage}
            />
            {prediction && (
              <ExplainabilityPanel
                attributions={prediction.feature_attributions}
                currentLanguage={currentLanguage}
              />
            )}
          </div>
        )}

        {/* Tab 4: Monsoon Break Analysis */}
        {activeTab === 'break' && (
          <div className="space-y-6">
            <BreakAnalysisSection
              breakDetails={breakDetails}
              currentLanguage={currentLanguage}
            />
            <FarmerAdvisorySection
              advisories={advisories}
              currentLanguage={currentLanguage}
              villageName={selectedVillage?.name || ""}
            />
          </div>
        )}

        {/* Tab 5: Farmer Advisory Section */}
        {activeTab === 'advisory' && (
          <div className="space-y-6">
            <FarmerAdvisorySection
              advisories={advisories}
              currentLanguage={currentLanguage}
              villageName={selectedVillage?.name || ""}
            />
            <DashboardCards
              prediction={prediction}
              weather={weather}
              currentLanguage={currentLanguage}
              onOpenOnsetDetail={() => setActiveTab('onset')}
              onOpenBreakDetail={() => setActiveTab('break')}
            />
          </div>
        )}

        {/* Tab 6: Early Warning Alert Center */}
        {activeTab === 'alerts' && (
          <div className="space-y-6">
            <AlertCenter
              alerts={alerts}
              currentLanguage={currentLanguage}
              currentRole={currentRole}
              villageId={selectedVillage?.id || 1}
              villageName={selectedVillage?.name || "Village"}
            />
          </div>
        )}

        {/* Tab 7: Historical Climatology & Analytics */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <HistoricalAnalytics
              historicalData={historicalData}
              villageName={selectedVillage?.name || "Village"}
              currentLanguage={currentLanguage}
            />
          </div>
        )}

        {/* Tab 8: AI Model Accuracy & Benchmarks */}
        {activeTab === 'accuracy' && (
          <div className="space-y-6">
            <ModelAccuracyDashboard
              metrics={modelMetrics}
              benchmarks={benchmarks}
              currentLanguage={currentLanguage}
            />
          </div>
        )}

        {/* Tab 9: Admin Dataset Operations */}
        {activeTab === 'admin' && (
          <div className="space-y-6">
            <AdminDatasetPanel currentLanguage={currentLanguage} />
          </div>
        )}

      </main>

      {/* 5. Footer */}
      <Footer currentLanguage={currentLanguage} />

      {/* Modals */}
      {showPresentation && (
        <SihPresentationMode
          onClose={() => setShowPresentation(false)}
          onNavigateToTab={(tab) => {
            setActiveTab(tab);
            setShowPresentation(false);
          }}
          currentLanguage={currentLanguage}
        />
      )}

      {showExportModal && (
        <ReportExportModal
          onClose={() => setShowExportModal(false)}
          prediction={prediction}
          village={selectedVillage}
          block={selectedBlock}
          district={selectedDistrict}
        />
      )}

    </div>
  );
}

export default App;
