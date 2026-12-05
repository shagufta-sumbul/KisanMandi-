import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
  TrendingUp,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  CROPS,
  getCropById,
  getHubById,
  getRateForHubCrop,
  HUBS,
  MOISTURE_OPTIONS,
  TRANSPORT_OPTIONS,
} from "../data/biharMandiData";
import {
  CropId,
  HubCropRate,
  HubId,
  MoistureGrade,
  ProfitBreakdown,
  ProfitInputs,
  SavedLotRecord,
  TransportMode,
} from "../types/mandi";
import { isSpeechSupported, speakText, stopSpeaking } from "../utils/speechHelper";
import { CropThumbnail } from "./CropThumbnail";

interface ProfitCalculatorViewProps {
  inputs: ProfitInputs;
  breakdown: ProfitBreakdown;
  rates: HubCropRate[];
  savedLots: SavedLotRecord[];
  onChangeInputs: (next: Partial<ProfitInputs>) => void;
  onResetOfferToTypical: () => void;
  onSaveLot: () => void;
  onDeleteLot: (id: string) => void;
  onOpenAdvisor: () => void;
}

export const ProfitCalculatorView: React.FC<ProfitCalculatorViewProps> = ({
  inputs,
  breakdown,
  rates,
  savedLots,
  onChangeInputs,
  onResetOfferToTypical,
  onSaveLot,
  onDeleteLot,
  onOpenAdvisor,
}) => {
  const crop = getCropById(inputs.cropId);
  const hub = getHubById(inputs.hubId);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const stepQuantity = (delta: number) => {
    const next = Math.max(1, Math.min(500, inputs.quantityQuintals + delta));
    onChangeInputs({ quantityQuintals: next });
  };

  const stepOffer = (delta: number) => {
    const next = Math.max(100, inputs.traderOfferPerQtl + delta);
    onChangeInputs({ traderOfferPerQtl: next });
  };

  const handleToggleSpeech = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const speechSummary = `${crop.name}, ${inputs.quantityQuintals} quintals at ${hub.district} mandi. ${breakdown.verdictTitle}. Local trader net is ${breakdown.traderNetTotal} rupees. Mandi net take-home is ${breakdown.mandiNetTotal} rupees. ${breakdown.verdictSummary}`;
    setSpeaking(true);
    speakText(speechSummary, () => setSpeaking(false));
  };

  const isMandiBetter = breakdown.netGainAtMandi >= 500;
  const isHoldDry = breakdown.verdict === "HOLD_AND_DRY";

  const maxBarValue = Math.max(
    breakdown.traderNetTotal,
    breakdown.mandiNetTotal,
    1
  );
  const traderBarPct = Math.max(
    12,
    Math.round((breakdown.traderNetTotal / maxBarValue) * 100)
  );
  const mandiBarPct = Math.max(
    12,
    Math.round((breakdown.mandiNetTotal / maxBarValue) * 100)
  );

  return (
    <div className="space-y-7">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white border border-[#E6E2D8] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#17211B]">
                  1. Pick Your Crop & Nearest Mandi
                </h2>
                <p className="text-sm text-[#56635A] mt-0.5">
                  Tap a crop to load live Bihar wholesale rates for your hub.
                </p>
              </div>
              <span className="text-xs font-semibold text-[#9A5B0C] whitespace-nowrap">
                Step 1 of 2
              </span>
            </div>

            <div className="space-y-2.5">
              <label className="block text-sm font-semibold text-[#17211B]">
                Select Harvest Crop
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {CROPS.map((item) => {
                  const active = inputs.cropId === item.id;
                  const hubRate = getRateForHubCrop(rates, inputs.hubId, item.id);
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      transition={{ duration: 0.12 }}
                      onClick={() => onChangeInputs({ cropId: item.id as CropId })}
                      className={`min-h-[68px] p-2.5 rounded-2xl border text-left flex items-center gap-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155E3A] ${
                        active
                          ? "bg-[#155E3A] text-white border-[#155E3A] shadow-sm"
                          : "bg-[#FCFBF8] text-[#17211B] border-[#E4DFD3] hover:border-[#155E3A] hover:bg-[#F4F8F5]"
                      }`}
                    >
                      <CropThumbnail
                        cropId={item.id}
                        cropName={item.name}
                        sizeClass="w-12 h-12"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold leading-tight truncate">
                          {item.name}
                        </div>
                        <div
                          className={`text-xs truncate mt-0.5 ${
                            active ? "text-[#D4EAD9]" : "text-[#56635A]"
                          }`}
                        >
                          {item.localName.split(" ")[0]}
                        </div>
                        <div
                          className={`font-mono tabular-nums text-[11px] font-semibold mt-0.5 ${
                            active ? "text-[#FCD34D]" : "text-[#155E3A]"
                          }`}
                        >
                          INR {hubRate.benchmarkPerQtl.toLocaleString("en-IN")}/qtl
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <label className="block text-sm font-semibold text-[#17211B]">
                Select Bihar Mandi Hub
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {HUBS.map((item) => {
                  const active = inputs.hubId === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      transition={{ duration: 0.12 }}
                      onClick={() => onChangeInputs({ hubId: item.id as HubId })}
                      className={`min-h-[54px] px-3 py-2.5 rounded-xl border text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155E3A] ${
                        active
                          ? "bg-[#155E3A] text-white border-[#155E3A]"
                          : "bg-[#FCFBF8] text-[#17211B] border-[#E4DFD3] hover:border-[#155E3A] hover:bg-[#F4F8F5]"
                      }`}
                    >
                      <div className="flex items-center gap-1 text-sm font-bold leading-tight truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0 opacity-85" />
                        <span className="truncate">{item.district}</span>
                      </div>
                      <div
                        className={`text-[11px] mt-0.5 truncate ${
                          active ? "text-[#D4EAD9]" : "text-[#56635A]"
                        }`}
                      >
                        {item.mandiLabel.split("/")[0].trim()}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="bg-white border border-[#E6E2D8] rounded-2xl p-5 sm:p-6 space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#17211B]">
                  2. Enter Lot Size, Moisture & Hauling
                </h2>
                <p className="text-sm text-[#56635A] mt-0.5">
                  Slide or tap buttons to see your net take-home update instantly.
                </p>
              </div>
              <span className="text-xs font-semibold text-[#9A5B0C] whitespace-nowrap">
                Step 2 of 2
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2.5">
                <label
                  htmlFor="qty-input"
                  className="block text-sm font-semibold text-[#17211B]"
                >
                  Harvest Quantity (Quintals)
                </label>
                <div className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    aria-label="Decrease by 5 quintals"
                    onClick={() => stepQuantity(-5)}
                    className="min-h-[48px] min-w-[46px] px-2.5 rounded-xl border border-[#DFDBD0] bg-[#FAF8F2] text-sm font-bold text-[#17211B] hover:bg-[#EFECE2]"
                  >
                    -5
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    aria-label="Decrease by 1 quintal"
                    onClick={() => stepQuantity(-1)}
                    className="min-h-[48px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#DFDBD0] bg-[#FAF8F2] text-[#17211B] hover:bg-[#EFECE2]"
                  >
                    <Minus className="w-4 h-4" />
                  </motion.button>
                  <input
                    id="qty-input"
                    type="number"
                    min={1}
                    max={500}
                    value={inputs.quantityQuintals}
                    onChange={(e) =>
                      onChangeInputs({
                        quantityQuintals: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="min-h-[48px] w-full text-center font-mono tabular-nums text-lg font-bold rounded-xl border border-[#D4CFC2] bg-white text-[#17211B] focus:outline-2 focus:outline-[#155E3A]"
                  />
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    aria-label="Increase by 1 quintal"
                    onClick={() => stepQuantity(1)}
                    className="min-h-[48px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#DFDBD0] bg-[#FAF8F2] text-[#17211B] hover:bg-[#EFECE2]"
                  >
                    <Plus className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    aria-label="Increase by 5 quintals"
                    onClick={() => stepQuantity(5)}
                    className="min-h-[48px] min-w-[46px] px-2.5 rounded-xl border border-[#DFDBD0] bg-[#FAF8F2] text-sm font-bold text-[#17211B] hover:bg-[#EFECE2]"
                  >
                    +5
                  </motion.button>
                </div>
                <input
                  type="range"
                  aria-label="Harvest quantity slider"
                  min={1}
                  max={120}
                  value={Math.min(120, inputs.quantityQuintals)}
                  onChange={(e) =>
                    onChangeInputs({ quantityQuintals: Number(e.target.value) })
                  }
                  className="harvest-slider w-full h-2 rounded-lg cursor-pointer"
                />
                <p className="text-xs text-[#56635A]">
                  {inputs.quantityQuintals} quintals ={" "}
                  {(inputs.quantityQuintals * 100).toLocaleString("en-IN")} kg
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="trader-offer-input"
                    className="block text-sm font-semibold text-[#17211B]"
                  >
                    Local Trader Offer (INR/qtl)
                  </label>
                  <button
                    type="button"
                    onClick={onResetOfferToTypical}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#155E3A] hover:underline whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset offer
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    aria-label="Decrease trader offer by 50 rupees"
                    onClick={() => stepOffer(-50)}
                    className="min-h-[48px] min-w-[48px] px-2.5 rounded-xl border border-[#DFDBD0] bg-[#FAF8F2] text-xs font-bold text-[#17211B] hover:bg-[#EFECE2]"
                  >
                    -50
                  </motion.button>
                  <input
                    id="trader-offer-input"
                    type="number"
                    min={100}
                    step={10}
                    value={inputs.traderOfferPerQtl}
                    onChange={(e) =>
                      onChangeInputs({
                        traderOfferPerQtl: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="min-h-[48px] w-full text-center font-mono tabular-nums text-lg font-bold rounded-xl border border-[#D4CFC2] bg-white text-[#17211B] focus:outline-2 focus:outline-[#155E3A]"
                  />
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    aria-label="Increase trader offer by 50 rupees"
                    onClick={() => stepOffer(50)}
                    className="min-h-[48px] min-w-[48px] px-2.5 rounded-xl border border-[#DFDBD0] bg-[#FAF8F2] text-xs font-bold text-[#17211B] hover:bg-[#EFECE2]"
                  >
                    +50
                  </motion.button>
                </div>
                <p className="text-xs text-[#56635A] pt-1">
                  Price offered by village buyer / bepari at your farm gate
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-sm font-semibold text-[#17211B]">
                Crop Moisture & Grade
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {MOISTURE_OPTIONS.map((opt) => {
                  const active = inputs.moistureGrade === opt.id;
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.12 }}
                      onClick={() =>
                        onChangeInputs({ moistureGrade: opt.id as MoistureGrade })
                      }
                      className={`min-h-[58px] px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                        active
                          ? "bg-[#E9F4EC] text-[#17211B] border-[#155E3A]"
                          : "bg-[#FCFBF8] text-[#17211B] border-[#E4DFD3] hover:border-[#155E3A]"
                      }`}
                    >
                      <div className="text-sm font-bold">{opt.label}</div>
                      <div className="text-xs text-[#56635A] mt-0.5">{opt.detail}</div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-sm font-semibold text-[#17211B]">
                Transport to {hub.district} Mandi
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {TRANSPORT_OPTIONS.map((opt) => {
                  const active = inputs.transportMode === opt.id;
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.12 }}
                      onClick={() =>
                        onChangeInputs({ transportMode: opt.id as TransportMode })
                      }
                      className={`min-h-[58px] px-3 py-2.5 rounded-xl border text-left transition-colors ${
                        active
                          ? "bg-[#E9F4EC] text-[#17211B] border-[#155E3A]"
                          : "bg-[#FCFBF8] text-[#17211B] border-[#E4DFD3] hover:border-[#155E3A]"
                      }`}
                    >
                      <div className="text-sm font-bold leading-tight">{opt.label}</div>
                      <div className="text-xs text-[#56635A] mt-0.5">{opt.hint}</div>
                    </motion.button>
                  );
                })}
              </div>
              {inputs.transportMode === TransportMode.CUSTOM && (
                <div className="pt-2">
                  <label
                    htmlFor="custom-transport"
                    className="block text-xs font-semibold text-[#56635A] mb-1.5"
                  >
                    Total Transport Cost for All {inputs.quantityQuintals} Quintals (INR)
                  </label>
                  <input
                    id="custom-transport"
                    type="number"
                    min={0}
                    step={50}
                    value={inputs.customTransportCost}
                    onChange={(e) =>
                      onChangeInputs({
                        customTransportCost: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="min-h-[48px] w-full sm:w-56 px-3.5 font-mono tabular-nums text-base font-bold rounded-xl border border-[#D4CFC2] bg-white text-[#17211B]"
                  />
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
          <motion.section
            key={`${inputs.cropId}-${inputs.hubId}-${breakdown.verdict}`}
            initial={{ opacity: 0.92, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`rounded-2xl p-6 text-white shadow-sm ${
              isHoldDry
                ? "bg-gradient-to-br from-[#9A4A0B] to-[#78350F]"
                : isMandiBetter
                  ? "bg-gradient-to-br from-[#155E3A] to-[#0E3F27]"
                  : "bg-gradient-to-br from-[#27382F] to-[#1A2620]"
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs text-white/85">
              <span>
                {crop.name} · {hub.district} · {inputs.quantityQuintals} qtl
              </span>
              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={handleToggleSpeech}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  {speaking ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>Stop Audio</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="mt-3.5 flex items-start gap-3">
              {isMandiBetter ? (
                <TrendingUp className="w-6 h-6 shrink-0 mt-0.5 text-[#FCD34D]" />
              ) : (
                <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5 text-[#FCD34D]" />
              )}
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold leading-snug text-balance">
                  {breakdown.verdictTitle}
                </h2>
                <p className="text-sm text-white/90 mt-1.5 leading-relaxed">
                  {breakdown.verdictSummary}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3 pt-4 border-t border-white/15">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-white/80">Local Trader Take-Home</span>
                  <span className="font-mono tabular-nums font-bold">
                    INR {breakdown.traderNetTotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white/75 transition-all duration-200"
                    style={{ width: `${traderBarPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-white/85">Mandi Net Take-Home</span>
                  <span className="font-mono tabular-nums font-bold text-[#FCD34D]">
                    INR {breakdown.mandiNetTotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#FBBF24] transition-all duration-200"
                    style={{ width: `${mandiBarPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-white/80 pt-3 border-t border-white/15">
              <span className="font-mono tabular-nums">
                Trader: INR {inputs.traderOfferPerQtl.toLocaleString("en-IN")}/qtl
              </span>
              <span className="font-mono tabular-nums text-[#FCD34D] font-semibold">
                Mandi Net: INR {breakdown.mandiNetPerQtl.toLocaleString("en-IN")}/qtl
              </span>
            </div>
          </motion.section>

          <section className="bg-white border border-[#E6E2D8] rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-bold text-[#17211B]">
              Take-Home Calculation Breakdown
            </h3>

            <dl className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#56635A]">{hub.district} benchmark rate</dt>
                <dd className="font-mono tabular-nums font-semibold text-[#17211B]">
                  INR {breakdown.rawBenchmarkPerQtl.toLocaleString("en-IN")}/qtl
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#56635A]">Quality / moisture adjustment</dt>
                <dd className="font-mono tabular-nums font-semibold text-[#17211B]">
                  {breakdown.qualityAdjustmentPerQtl >= 0 ? "+" : ""}
                  INR {breakdown.qualityAdjustmentPerQtl.toLocaleString("en-IN")}/qtl
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#EFECE2]">
                <dt className="text-[#56635A]">
                  Gross mandi value ({inputs.quantityQuintals} qtl)
                </dt>
                <dd className="font-mono tabular-nums font-semibold text-[#17211B]">
                  INR {breakdown.mandiGrossTotal.toLocaleString("en-IN")}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#56635A]">Estimated transport & hauling</dt>
                <dd className="font-mono tabular-nums font-semibold text-[#991B1B]">
                  - INR {breakdown.transportCostTotal.toLocaleString("en-IN")}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#56635A]">Mandi weighing & unloading</dt>
                <dd className="font-mono tabular-nums font-semibold text-[#991B1B]">
                  - INR {breakdown.handlingCostTotal.toLocaleString("en-IN")}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 pt-2.5 border-t border-[#DFDBD0] text-base">
                <dt className="font-bold text-[#17211B]">
                  Net difference (Mandi vs Trader)
                </dt>
                <dd
                  className={`font-mono tabular-nums font-bold ${
                    breakdown.netGainAtMandi >= 0
                      ? "text-[#155E3A]"
                      : "text-[#991B1B]"
                  }`}
                >
                  {breakdown.netGainAtMandi >= 0 ? "+" : "-"} INR{" "}
                  {Math.abs(breakdown.netGainAtMandi).toLocaleString("en-IN")}
                </dd>
              </div>
            </dl>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={onOpenAdvisor}
                className="flex-1 min-h-[48px] px-4 py-3 rounded-xl bg-[#D97706] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#B45309] transition-colors whitespace-nowrap"
              >
                <span>Get Negotiation & Storage Plan</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={onSaveLot}
                className="min-h-[48px] px-4 py-3 rounded-xl border border-[#D4CFC2] bg-[#FAF8F2] text-[#17211B] text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#EFECE2] whitespace-nowrap"
              >
                <Bookmark className="w-4 h-4 shrink-0" />
                <span>Save Offer</span>
              </motion.button>
            </div>
          </section>
        </div>
      </div>

      {savedLots.length > 0 && (
        <section className="bg-white border border-[#E6E2D8] rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#17211B]">
              Saved Buyer Offers (Stored Offline on Device)
            </h3>
            <p className="text-xs text-[#56635A] mt-0.5">
              Compare offers from multiple village traders before finalizing your sale.
            </p>
          </div>

          <div className="divide-y divide-[#EFECE2]">
            {savedLots.map((lot) => (
              <div
                key={lot.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-bold text-[#17211B]">
                    {lot.cropName} · {lot.quantityQuintals} qtl · {lot.hubDistrict} Mandi
                  </div>
                  <div className="text-xs text-[#56635A] mt-0.5">
                    {lot.moistureLabel} · Trader Offer INR{" "}
                    <span className="font-mono tabular-nums">
                      {lot.traderOfferPerQtl.toLocaleString("en-IN")}
                    </span>
                    /qtl · {lot.verdictTitle}
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="text-right">
                    <div className="text-xs text-[#56635A]">Mandi Net Advantage</div>
                    <div
                      className={`font-mono tabular-nums text-sm font-bold ${
                        lot.netGainAtMandi >= 0 ? "text-[#155E3A]" : "text-[#991B1B]"
                      }`}
                    >
                      {lot.netGainAtMandi >= 0 ? "+" : "-"}INR{" "}
                      {Math.abs(lot.netGainAtMandi).toLocaleString("en-IN")}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove saved ${lot.cropName} lot`}
                    onClick={() => onDeleteLot(lot.id)}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#56635A] hover:text-[#991B1B] hover:bg-[#FEF2F2] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
