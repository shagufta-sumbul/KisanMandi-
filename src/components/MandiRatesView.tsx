import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Download,
  Minus,
} from "lucide-react";
import { CROPS, getCropById, getHubById } from "../data/biharMandiData";
import { CropId, HubCropRate, HubId } from "../types/mandi";
import { CropThumbnail } from "./CropThumbnail";

interface MandiRatesViewProps {
  rates: HubCropRate[];
  lastSyncedAt: string;
  onSelectForCalculator: (hubId: HubId, cropId: CropId) => void;
}

export const MandiRatesView: React.FC<MandiRatesViewProps> = ({
  rates,
  lastSyncedAt,
  onSelectForCalculator,
}) => {
  const [selectedCrop, setSelectedCrop] = useState<CropId | "all">("all");

  const filteredRates = useMemo(() => {
    if (selectedCrop === "all") return rates;
    return rates.filter((r) => r.cropId === selectedCrop);
  }, [rates, selectedCrop]);

  const handleDownloadCsv = () => {
    const header = [
      "District",
      "Mandi Hub",
      "Crop",
      "Benchmark INR/Qtl",
      "Min INR/Qtl",
      "Max INR/Qtl",
      "MSP Reference INR/Qtl",
      "7-Day Trend %",
    ].join(",");

    const rows = filteredRates.map((r) => {
      const hub = getHubById(r.hubId);
      const crop = getCropById(r.cropId);
      return [
        hub.district,
        `"${r.mandiName}"`,
        crop.name,
        r.benchmarkPerQtl,
        r.minPerQtl,
        r.maxPerQtl,
        crop.mspPerQtl ?? "N/A",
        `${r.trendPct}%`,
      ].join(",");
    });

    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bihar_mandi_rates_${selectedCrop}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderTrend = (trend: HubCropRate["trend7d"], pct: number) => {
    if (trend === "up") {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#155E3A] font-mono tabular-nums">
          <ArrowUpRight className="w-3.5 h-3.5" />
          +{pct.toFixed(1)}% Up
        </span>
      );
    }
    if (trend === "down") {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#991B1B] font-mono tabular-nums">
          <ArrowDownRight className="w-3.5 h-3.5" />
          {pct.toFixed(1)}% Down
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#56635A] font-mono tabular-nums">
        <Minus className="w-3.5 h-3.5" />
        Steady
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E6E2D8] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#17211B]">
            Bihar Mandi Benchmark Rates
          </h2>
          <p className="text-sm text-[#56635A] mt-1">
            Cached locally for zero-signal fields · Last updated{" "}
            {new Date(lastSyncedAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D4CFC2] bg-[#FAF8F2] text-sm font-bold text-[#17211B] inline-flex items-center gap-2 hover:bg-[#EFECE2] whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCrop("all")}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold border transition-colors whitespace-nowrap ${
            selectedCrop === "all"
              ? "bg-[#155E3A] text-white border-[#155E3A]"
              : "bg-white text-[#17211B] border-[#DFDBD0] hover:border-[#155E3A]"
          }`}
        >
          All 5 Crops
        </button>
        {CROPS.map((crop) => {
          const active = selectedCrop === crop.id;
          return (
            <button
              key={crop.id}
              type="button"
              onClick={() => setSelectedCrop(crop.id)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold border transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                active
                  ? "bg-[#155E3A] text-white border-[#155E3A]"
                  : "bg-white text-[#17211B] border-[#DFDBD0] hover:border-[#155E3A]"
              }`}
            >
              <CropThumbnail
                cropId={crop.id}
                cropName={crop.name}
                sizeClass="w-6 h-6"
              />
              <span>{crop.name}</span>
            </button>
          );
        })}
      </div>

      <div className="bg-white border border-[#E6E2D8] rounded-2xl overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E6E2D8] bg-[#FAF8F2] text-xs font-semibold text-[#56635A]">
                <th className="py-3.5 px-5">District & Mandi</th>
                <th className="py-3.5 px-4">Crop</th>
                <th className="py-3.5 px-4">Modal Rate</th>
                <th className="py-3.5 px-4">Price Band (Min-Max)</th>
                <th className="py-3.5 px-4">MSP Floor</th>
                <th className="py-3.5 px-4">7-Day Trend</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE2] text-sm">
              {filteredRates.map((row) => {
                const hub = getHubById(row.hubId);
                const crop = getCropById(row.cropId);
                return (
                  <tr
                    key={`${row.hubId}-${row.cropId}`}
                    className="hover:bg-[#FAF8F2] transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-[#17211B]">{hub.district}</div>
                      <div className="text-xs text-[#56635A]">{row.mandiName}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <CropThumbnail
                          cropId={crop.id}
                          cropName={crop.name}
                          sizeClass="w-8 h-8"
                        />
                        <div>
                          <div className="font-semibold text-[#17211B]">{crop.name}</div>
                          <div className="text-xs text-[#56635A]">{crop.season}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums font-bold text-[#155E3A]">
                      INR {row.benchmarkPerQtl.toLocaleString("en-IN")}/qtl
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-[#56635A]">
                      INR {row.minPerQtl.toLocaleString("en-IN")} -{" "}
                      {row.maxPerQtl.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-[#56635A]">
                      {crop.mspPerQtl
                        ? `INR ${crop.mspPerQtl.toLocaleString("en-IN")}`
                        : "Market-led"}
                    </td>
                    <td className="py-3.5 px-4">
                      {renderTrend(row.trend7d, row.trendPct)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onSelectForCalculator(row.hubId, row.cropId)}
                        className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#E9F4EC] text-[#155E3A] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#D5EAD9] whitespace-nowrap"
                      >
                        <span>Calculate</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </motion.button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="md:hidden divide-y divide-[#EFECE2]">
          {filteredRates.map((row) => {
            const hub = getHubById(row.hubId);
            const crop = getCropById(row.cropId);
            return (
              <div key={`${row.hubId}-${row.cropId}`} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <CropThumbnail
                      cropId={crop.id}
                      cropName={crop.name}
                      sizeClass="w-10 h-10"
                    />
                    <div>
                      <div className="text-sm font-bold text-[#17211B]">
                        {crop.name} · {hub.district}
                      </div>
                      <div className="text-xs text-[#56635A]">{row.mandiName}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono tabular-nums text-base font-extrabold text-[#155E3A]">
                      INR {row.benchmarkPerQtl.toLocaleString("en-IN")}
                    </div>
                    <div className="text-[11px] text-[#56635A]">per quintal</div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#56635A]">
                  <span className="font-mono tabular-nums">
                    Range: INR {row.minPerQtl.toLocaleString("en-IN")} -{" "}
                    {row.maxPerQtl.toLocaleString("en-IN")}
                  </span>
                  {renderTrend(row.trend7d, row.trendPct)}
                </div>
                <button
                  type="button"
                  onClick={() => onSelectForCalculator(row.hubId, row.cropId)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#E9F4EC] text-[#155E3A] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <span>Use {hub.district} Rate in Calculator</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
