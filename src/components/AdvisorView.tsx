import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Check,
  Copy,
  RefreshCw,
  ShieldCheck,
  Volume2,
  VolumeX,
  Warehouse,
  WifiOff,
} from "lucide-react";
import { getCropById, getHubById, MOISTURE_OPTIONS } from "../data/biharMandiData";
import { AdvisorResult, ProfitBreakdown, ProfitInputs } from "../types/mandi";
import { generateOfflineRuleAdvice } from "../utils/offlineAdvisor";
import { isSpeechSupported, speakText, stopSpeaking } from "../utils/speechHelper";
import { CropThumbnail } from "./CropThumbnail";

interface AdvisorViewProps {
  inputs: ProfitInputs;
  breakdown: ProfitBreakdown;
  isOfflineEffective: boolean;
  onBackToCalculator: () => void;
}

export const AdvisorView: React.FC<AdvisorViewProps> = ({
  inputs,
  breakdown,
  isOfflineEffective,
  onBackToCalculator,
}) => {
  const crop = getCropById(inputs.cropId);
  const hub = getHubById(inputs.hubId);
  const moistureLabel =
    MOISTURE_OPTIONS.find((m) => m.id === inputs.moistureGrade)?.label ??
    "Standard / Fair";

  const [result, setResult] = useState<AdvisorResult>(() =>
    generateOfflineRuleAdvice(inputs, breakdown)
  );
  const [loadingGemini, setLoadingGemini] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);
  const [speakingScript, setSpeakingScript] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setResult(generateOfflineRuleAdvice(inputs, breakdown));
    setCheckedItems({});
    setFallbackNotice(null);
    return () => stopSpeaking();
  }, [inputs, breakdown]);

  const requestAdvice = async () => {
    if (isOfflineEffective) {
      setResult(generateOfflineRuleAdvice(inputs, breakdown));
      setFallbackNotice(
        "No active internet connection — generated instant guidance using the on-device Offline Rule Engine."
      );
      return;
    }

    setLoadingGemini(true);
    setFallbackNotice(null);
    try {
      const response = await fetch("/api/advise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop: crop.name,
          mandiHub: hub.district,
          quantityQuintals: inputs.quantityQuintals,
          moistureGrade: moistureLabel,
          traderOfferPerQtl: inputs.traderOfferPerQtl,
          mandiBenchmarkPerQtl: breakdown.rawBenchmarkPerQtl,
          adjustedMandiPerQtl: breakdown.adjustedMandiPerQtl,
          transportCostTotal: breakdown.transportCostTotal,
          mandiNetTotal: breakdown.mandiNetTotal,
          traderNetTotal: breakdown.traderNetTotal,
          netGainAtMandi: breakdown.netGainAtMandi,
          mspPerQtl: crop.mspPerQtl,
        }),
      });

      if (!response.ok) {
        const errData = (await response.json().catch(() => ({}))) as {
          message?: string;
        };
        throw new Error(errData.message || "Unable to reach AI advisor");
      }

      const data = (await response.json()) as {
        generatedAt: string;
        model: string;
        advice: AdvisorResult["advice"];
      };

      setResult({
        source: "gemini",
        modelLabel: "Gemini AI Advisor",
        generatedAt: data.generatedAt,
        advice: data.advice,
      });
    } catch (err: unknown) {
      const offline = generateOfflineRuleAdvice(inputs, breakdown);
      setResult(offline);
      const reason =
        err instanceof Error ? err.message : "Network request failed";
      setFallbackNotice(
        `Switched automatically to Offline Rule Engine (${reason}).`
      );
    } finally {
      setLoadingGemini(false);
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(result.advice.negotiationScript);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    } catch {
      // Ignore clipboard failures on restricted mobile browsers
    }
  };

  const handleSpeakScript = () => {
    if (speakingScript) {
      stopSpeaking();
      setSpeakingScript(false);
      return;
    }
    setSpeakingScript(true);
    speakText(result.advice.negotiationScript, () => setSpeakingScript(false));
  };

  const toggleCheck = (index: number) => {
    setCheckedItems((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const completedCount = Object.values(checkedItems).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E6E2D8] rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <CropThumbnail
            cropId={inputs.cropId}
            cropName={crop.name}
            sizeClass="w-14 h-14"
          />
          <div>
            <div className="text-xs font-medium text-[#56635A]">
              Active Lot · {crop.name} · {inputs.quantityQuintals} qtl · {hub.district} Mandi · {moistureLabel}
            </div>
            <h2 className="text-xl font-bold text-[#17211B] mt-0.5">
              Negotiation & Storage Advisor
            </h2>
            <p className="text-sm text-[#56635A] mt-0.5">
              Live Gemini AI guidance online, with instant Offline Rule Engine backup in the field.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBackToCalculator}
            className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#D4CFC2] bg-[#FAF8F2] text-sm font-bold text-[#17211B] hover:bg-[#EFECE2] whitespace-nowrap"
          >
            Edit Lot Numbers
          </button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={requestAdvice}
            disabled={loadingGemini}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#155E3A] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#104A2E] disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw className={`w-4 h-4 ${loadingGemini ? "animate-spin" : ""}`} />
            <span>
              {loadingGemini
                ? "Asking Gemini AI..."
                : isOfflineEffective
                  ? "Refresh Offline Advice"
                  : "Generate Live Gemini Advice"}
            </span>
          </motion.button>
        </div>
      </div>

      {fallbackNotice && (
        <div className="bg-[#FEF7E6] border border-[#E9C982] rounded-xl px-4 py-3 text-sm text-[#6B4208] flex items-center gap-2.5">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{fallbackNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          <section className="bg-white border border-[#E6E2D8] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#56635A]">
              <span>
                Source: <strong className="text-[#17211B]">{result.modelLabel}</strong>
              </span>
              <span>
                {result.source === "gemini"
                  ? "Live cloud guidance"
                  : "Zero-data local fallback"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="bg-[#E9F4EC] rounded-xl p-4">
                <div className="text-xs font-medium text-[#3C5C49]">
                  Recommended Decision
                </div>
                <div className="text-lg font-extrabold text-[#155E3A] mt-1">
                  {result.advice.recommendedAction}
                </div>
              </div>
              <div className="bg-[#FEF5E4] rounded-xl p-4">
                <div className="text-xs font-medium text-[#7C4A10]">
                  Target Counter-Offer
                </div>
                <div className="font-mono tabular-nums text-lg font-extrabold text-[#9A4A0B] mt-1">
                  INR {result.advice.targetCounterOfferPerQtl.toLocaleString("en-IN")} / qtl
                </div>
              </div>
            </div>

            <div className="pt-2 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#17211B]">
                  What to Say to the Trader
                </h3>
                <div className="flex items-center gap-2">
                  {isSpeechSupported() && (
                    <button
                      type="button"
                      onClick={handleSpeakScript}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#DFDBD0] bg-[#FAF8F2] text-xs font-bold text-[#17211B] inline-flex items-center gap-1.5 hover:bg-[#EFECE2] whitespace-nowrap"
                    >
                      {speakingScript ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-[#9A4A0B]" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-[#155E3A]" />
                          <span>Listen</span>
                        </>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyScript}
                    className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#DFDBD0] bg-[#FAF8F2] text-xs font-bold text-[#17211B] inline-flex items-center gap-1.5 hover:bg-[#EFECE2] whitespace-nowrap"
                  >
                    {copiedScript ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#155E3A]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Script</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              <p className="text-base text-[#17211B] leading-relaxed bg-[#FAF8F2] border border-[#E6E2D8] rounded-xl p-4">
                {result.advice.negotiationScript}
              </p>
            </div>
          </section>

          <section className="bg-white border border-[#E6E2D8] rounded-2xl p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Warehouse className="w-5 h-5 text-[#155E3A]" />
              <h3 className="text-base font-bold text-[#17211B]">
                Storage vs. Immediate Sale Guidance
              </h3>
            </div>
            <p className="text-sm sm:text-base text-[#2D3B34] leading-relaxed">
              {result.advice.storageAdvice}
            </p>
            <div className="pt-2 text-xs text-[#56635A] flex flex-wrap gap-x-4 gap-y-1">
              <span>Safe ambient window: {crop.ambientShelfLifeDays} days</span>
              <span>·</span>
              <span>Target moisture: {crop.idealMoistureLabel}</span>
              <span>·</span>
              <span>
                Cold storage:{" "}
                {crop.coldStorageRecommended ? "Recommended" : "Dry warehouse / hermetic bags"}
              </span>
            </div>
          </section>
        </div>

        <div className="lg:col-span-5">
          <section className="bg-white border border-[#E6E2D8] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#155E3A]" />
                <h3 className="text-base font-bold text-[#17211B]">
                  Pre-Sale Checklist
                </h3>
              </div>
              <span className="font-mono tabular-nums text-xs font-bold text-[#155E3A]">
                {completedCount}/{result.advice.qualityChecklist.length} Done
              </span>
            </div>
            <p className="text-xs text-[#56635A]">
              Tap each check at the farm gate or mandi yard before handing over bags.
            </p>

            <div className="space-y-2.5">
              {result.advice.qualityChecklist.map((item, idx) => {
                const done = Boolean(checkedItems[idx]);
                return (
                  <motion.button
                    key={idx}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => toggleCheck(idx)}
                    className={`w-full min-h-[56px] p-3.5 rounded-xl border text-left flex items-start gap-3 transition-colors ${
                      done
                        ? "bg-[#E9F4EC] border-[#155E3A] text-[#17211B]"
                        : "bg-[#FCFBF8] border-[#E4DFD3] text-[#17211B] hover:border-[#155E3A]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        done
                          ? "bg-[#155E3A] border-[#155E3A] text-white"
                          : "bg-white border-[#B9C4B4]"
                      }`}
                    >
                      {done && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span className={`text-sm leading-snug ${done ? "line-through text-[#56635A]" : ""}`}>
                      {item}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
