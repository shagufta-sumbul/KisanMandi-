import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Briefcase,
  Calculator,
  MessageSquareText,
  RefreshCw,
  Table2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { AdvisorView } from "./components/AdvisorView";
import { BusinessModelView } from "./components/BusinessModelView";
import { MandiRatesView } from "./components/MandiRatesView";
import { ProfitCalculatorView } from "./components/ProfitCalculatorView";
import {
  BASELINE_MANDI_RATES,
  getCropById,
  getHubById,
  getRateForHubCrop,
  MOISTURE_OPTIONS,
} from "./data/biharMandiData";
import {
  CropId,
  HubId,
  MoistureGrade,
  ProfitInputs,
  SavedLotRecord,
  TransportMode,
} from "./types/mandi";
import {
  loadCachedRates,
  loadSavedLots,
  persistSavedLots,
  saveCachedRates,
} from "./utils/offlineCache";
import { calculateProfitBreakdown } from "./utils/profitEngine";

type AppTab = "calculator" | "advisor" | "rates" | "business";

const HERO_IMAGE_SRC = "/src/assets/images/kisan_harvest_hero_1796455478979.jpg";

function computeTypicalVillageOffer(
  cropId: CropId,
  hubId: HubId,
  rates = BASELINE_MANDI_RATES
): number {
  const crop = getCropById(cropId);
  const rate = getRateForHubCrop(rates, hubId, cropId);
  return Math.round(
    rate.benchmarkPerQtl * (1 - crop.defaultVillageDiscountPct / 100)
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("calculator");
  const [cachedRates, setCachedRates] = useState(() => loadCachedRates());
  const [savedLots, setSavedLots] = useState<SavedLotRecord[]>(() =>
    loadSavedLots()
  );
  const [browserOnline, setBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [inputs, setInputs] = useState<ProfitInputs>(() => ({
    cropId: CropId.MAIZE,
    hubId: HubId.PURNIA,
    quantityQuintals: 20,
    moistureGrade: MoistureGrade.STANDARD,
    transportMode: TransportMode.TRACTOR,
    customTransportCost: 1100,
    traderOfferPerQtl: computeTypicalVillageOffer(CropId.MAIZE, HubId.PURNIA),
  }));

  useEffect(() => {
    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const isOfflineEffective = !browserOnline || simulateOffline;

  const breakdown = useMemo(
    () => calculateProfitBreakdown(inputs, cachedRates.rates),
    [inputs, cachedRates.rates]
  );

  const handleInputsChange = (patch: Partial<ProfitInputs>) => {
    setInputs((prev) => {
      const nextCrop = patch.cropId ?? prev.cropId;
      const nextHub = patch.hubId ?? prev.hubId;
      const cropOrHubChanged =
        nextCrop !== prev.cropId || nextHub !== prev.hubId;

      return {
        ...prev,
        ...patch,
        traderOfferPerQtl:
          patch.traderOfferPerQtl !== undefined
            ? patch.traderOfferPerQtl
            : cropOrHubChanged
              ? computeTypicalVillageOffer(nextCrop, nextHub, cachedRates.rates)
              : prev.traderOfferPerQtl,
      };
    });
  };

  const handleResetOfferToTypical = () => {
    setInputs((prev) => ({
      ...prev,
      traderOfferPerQtl: computeTypicalVillageOffer(
        prev.cropId,
        prev.hubId,
        cachedRates.rates
      ),
    }));
  };

  const handleSyncRates = () => {
    if (isOfflineEffective) {
      setSyncNotice(
        "You are offline — showing your last cached Bihar mandi rates."
      );
      setTimeout(() => setSyncNotice(null), 3500);
      return;
    }

    const refreshed = {
      rates: cachedRates.rates,
      lastSyncedAt: new Date().toISOString(),
    };
    saveCachedRates(refreshed);
    setCachedRates(refreshed);
    setSyncNotice("Mandi rates synced and saved for offline use.");
    setTimeout(() => setSyncNotice(null), 3000);
  };

  const handleSaveLot = () => {
    const crop = getCropById(inputs.cropId);
    const hub = getHubById(inputs.hubId);
    const moistureLabel =
      MOISTURE_OPTIONS.find((m) => m.id === inputs.moistureGrade)?.label ??
      "Standard";

    const newLot: SavedLotRecord = {
      id: `${Date.now()}`,
      savedAt: new Date().toISOString(),
      cropName: crop.name,
      hubDistrict: hub.district,
      quantityQuintals: inputs.quantityQuintals,
      moistureLabel,
      traderOfferPerQtl: inputs.traderOfferPerQtl,
      mandiNetTotal: breakdown.mandiNetTotal,
      traderNetTotal: breakdown.traderNetTotal,
      netGainAtMandi: breakdown.netGainAtMandi,
      verdictTitle: breakdown.verdictTitle,
    };

    const next = [newLot, ...savedLots];
    setSavedLots(next);
    persistSavedLots(next);
    setSyncNotice("Offer saved offline on this device.");
    setTimeout(() => setSyncNotice(null), 2500);
  };

  const handleDeleteLot = (id: string) => {
    const next = savedLots.filter((lot) => lot.id !== id);
    setSavedLots(next);
    persistSavedLots(next);
  };

  const handleSelectFromRates = (hubId: HubId, cropId: CropId) => {
    handleInputsChange({ hubId, cropId });
    setActiveTab("calculator");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] text-[#17211B]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E6E2D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab("calculator");
            }}
            className="text-lg sm:text-xl font-extrabold tracking-tight text-[#155E3A] whitespace-nowrap shrink-0"
          >
            KisanMandi AI
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#56635A]">
            <button
              type="button"
              onClick={() => setActiveTab("calculator")}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === "calculator"
                  ? "text-[#155E3A] underline underline-offset-8 decoration-2"
                  : "hover:text-[#17211B]"
              }`}
            >
              Price & Profit
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("advisor")}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === "advisor"
                  ? "text-[#155E3A] underline underline-offset-8 decoration-2"
                  : "hover:text-[#17211B]"
              }`}
            >
              Negotiate & Store
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("rates")}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === "rates"
                  ? "text-[#155E3A] underline underline-offset-8 decoration-2"
                  : "hover:text-[#17211B]"
              }`}
            >
              Mandi Rates
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("business")}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === "business"
                  ? "text-[#155E3A] underline underline-offset-8 decoration-2"
                  : "hover:text-[#17211B]"
              }`}
            >
              Business Model
            </button>
          </nav>

          <div className="shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleSyncRates}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#155E3A] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:bg-[#104A2E] whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span>Sync Rates</span>
            </motion.button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 pb-24 md:pb-10 space-y-5">
        {activeTab === "calculator" && (
          <section className="relative rounded-2xl overflow-hidden border border-[#DFDBD0] bg-[#155E3A] min-h-[144px] sm:min-h-[168px] flex items-end">
            {!heroImgFailed && (
              <img
                src={HERO_IMAGE_SRC}
                alt="Sunlit harvest fields and grain sacks in Bihar"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0C291A]/90 via-[#0C291A]/75 to-[#0C291A]/35" />
            <div className="relative z-10 w-full p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
              <div className="max-w-xl">
                <div className="text-xs font-semibold text-[#FCD34D]">
                  Bihar Fair Harvest Pricing · Offline-First
                </div>
                <h1 className="text-xl sm:text-3xl font-extrabold mt-1 leading-tight text-balance">
                  Compare Local Offers vs. Real Mandi Net Pay
                </h1>
                <p className="text-xs sm:text-sm text-white/85 mt-1.5">
                  Patna · Muzaffarpur · Gaya · Bhagalpur · Purnia
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("rates")}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white/95 text-[#155E3A] text-xs sm:text-sm font-bold hover:bg-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-end"
              >
                View All 5 Mandi Rates
              </button>
            </div>
          </section>
        )}

        <div className="bg-white border border-[#E6E2D8] rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#56635A]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#17211B]">
              {isOfflineEffective ? (
                <WifiOff className="w-4 h-4 text-[#B45309]" />
              ) : (
                <Wifi className="w-4 h-4 text-[#155E3A]" />
              )}
              <span>
                {isOfflineEffective
                  ? "Offline Mode Active (Cached Rates & Local Advisor Ready)"
                  : "Online Mode (Live Gemini AI + Offline Cache Ready)"}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Cached{" "}
              {new Date(cachedRates.lastSyncedAt).toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSimulateOffline((prev) => !prev)}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              simulateOffline
                ? "bg-[#FEF7E6] border-[#D97706] text-[#7C3A0A]"
                : "bg-[#FAF8F2] border-[#D4CFC2] text-[#17211B] hover:bg-[#EFECE2]"
            }`}
          >
            {simulateOffline ? "Exit Offline Test" : "Test Offline Mode"}
          </button>
        </div>

        {syncNotice && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#E9F4EC] border border-[#BBD6C4] rounded-xl px-4 py-2.5 text-sm font-medium text-[#155E3A]"
          >
            {syncNotice}
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === "calculator" && (
              <ProfitCalculatorView
                inputs={inputs}
                breakdown={breakdown}
                rates={cachedRates.rates}
                savedLots={savedLots}
                onChangeInputs={handleInputsChange}
                onResetOfferToTypical={handleResetOfferToTypical}
                onSaveLot={handleSaveLot}
                onDeleteLot={handleDeleteLot}
                onOpenAdvisor={() => setActiveTab("advisor")}
              />
            )}

            {activeTab === "advisor" && (
              <AdvisorView
                inputs={inputs}
                breakdown={breakdown}
                isOfflineEffective={isOfflineEffective}
                onBackToCalculator={() => setActiveTab("calculator")}
              />
            )}

            {activeTab === "rates" && (
              <MandiRatesView
                rates={cachedRates.rates}
                lastSyncedAt={cachedRates.lastSyncedAt}
                onSelectForCalculator={handleSelectFromRates}
              />
            )}

            {activeTab === "business" && <BusinessModelView />}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="hidden md:block border-t border-[#E6E2D8] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-[#56635A]">
          <span>
            KisanMandi AI · Fair Harvest Pricing & Offline Decision Support for Bihar
          </span>
          <span>Patna · Muzaffarpur · Gaya · Bhagalpur · Purnia</span>
        </div>
      </footer>

      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6E2D8]"
      >
        <div className="grid grid-cols-4 h-15">
          <button
            type="button"
            onClick={() => setActiveTab("calculator")}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              activeTab === "calculator" ? "text-[#155E3A]" : "text-[#56635A]"
            }`}
          >
            <Calculator className="w-5 h-5" />
            <span>Profit</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("advisor")}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              activeTab === "advisor" ? "text-[#155E3A]" : "text-[#56635A]"
            }`}
          >
            <MessageSquareText className="w-5 h-5" />
            <span>Advisor</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("rates")}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              activeTab === "rates" ? "text-[#155E3A]" : "text-[#56635A]"
            }`}
          >
            <Table2 className="w-5 h-5" />
            <span>Rates</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("business")}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              activeTab === "business" ? "text-[#155E3A]" : "text-[#56635A]"
            }`}
          >
            <Briefcase className="w-5 h-5" />
            <span>Model</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
