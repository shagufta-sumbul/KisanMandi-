import {
  getCropById,
  getRateForHubCrop,
  MOISTURE_OPTIONS,
  TRANSPORT_OPTIONS,
} from "../data/biharMandiData";
import {
  HubCropRate,
  MoistureGrade,
  ProfitBreakdown,
  ProfitInputs,
  TransportMode,
} from "../types/mandi";

export function estimateTransportCost(
  mode: TransportMode,
  quantityQuintals: number,
  customCost: number
): number {
  if (mode === TransportMode.CUSTOM) {
    return Math.max(0, Math.round(customCost));
  }
  const preset = TRANSPORT_OPTIONS.find((t) => t.id === mode) ?? TRANSPORT_OPTIONS[0];
  const qty = Math.max(1, quantityQuintals);
  return Math.round(preset.baseFee + preset.perQtlFee * qty);
}

export function calculateProfitBreakdown(
  inputs: ProfitInputs,
  rates: HubCropRate[]
): ProfitBreakdown {
  const crop = getCropById(inputs.cropId);
  const rateRow = getRateForHubCrop(rates, inputs.hubId, inputs.cropId);
  const moistureOpt =
    MOISTURE_OPTIONS.find((m) => m.id === inputs.moistureGrade) ?? MOISTURE_OPTIONS[1];

  const qty = Math.max(1, inputs.quantityQuintals);
  const rawBenchmarkPerQtl = rateRow.benchmarkPerQtl;
  const qualityMultiplier = moistureOpt.multiplier;
  const adjustedMandiPerQtl = Math.round(rawBenchmarkPerQtl * qualityMultiplier);
  const qualityAdjustmentPerQtl = adjustedMandiPerQtl - rawBenchmarkPerQtl;

  const mandiGrossTotal = adjustedMandiPerQtl * qty;
  const transportCostTotal = estimateTransportCost(
    inputs.transportMode,
    qty,
    inputs.customTransportCost
  );
  const handlingCostTotal = crop.handlingFeePerQtl * qty;
  const mandiNetTotal = Math.max(0, mandiGrossTotal - transportCostTotal - handlingCostTotal);
  const mandiNetPerQtl = Math.round(mandiNetTotal / qty);

  const traderNetTotal = Math.max(0, Math.round(inputs.traderOfferPerQtl * qty));
  const netGainAtMandi = mandiNetTotal - traderNetTotal;
  const breakEvenTraderPerQtl = mandiNetPerQtl;

  let verdict: ProfitBreakdown["verdict"] = "NEGOTIATE_TRADER";
  let verdictTitle = "Negotiate Trader Higher";
  let verdictSummary = "";

  if (
    inputs.moistureGrade === MoistureGrade.HIGH_MOISTURE &&
    !crop.coldStorageRecommended &&
    netGainAtMandi < 400
  ) {
    verdict = "HOLD_AND_DRY";
    verdictTitle = "Dry 2 Days Before Selling";
    verdictSummary = `High moisture cuts about INR ${Math.abs(qualityAdjustmentPerQtl)}/qtl from your rate. Drying your ${crop.name.toLowerCase()} first recovers more value than selling wet today.`;
  } else if (netGainAtMandi >= 500) {
    verdict = "SELL_AT_MANDI";
    verdictTitle = `Mandi Nets INR ${netGainAtMandi.toLocaleString("en-IN")} More`;
    verdictSummary = `Even after INR ${transportCostTotal.toLocaleString("en-IN")} hauling and mandi charges, delivering to the mandi pays INR ${(mandiNetPerQtl - inputs.traderOfferPerQtl).toLocaleString("en-IN")}/qtl above the local offer.`;
  } else if (netGainAtMandi > 0) {
    verdict = "NEGOTIATE_TRADER";
    verdictTitle = `Counter Trader at INR ${breakEvenTraderPerQtl.toLocaleString("en-IN")}/qtl`;
    verdictSummary = `The mandi net advantage is modest (INR ${netGainAtMandi.toLocaleString("en-IN")} total). Use the mandi benchmark to push the village trader up and save travel time.`;
  } else {
    verdict = "NEGOTIATE_TRADER";
    verdictTitle = "Local Offer Matches Mandi Net";
    verdictSummary = `The village offer equals or beats the net mandi return after transport. Confirm electronic weighing and spot payment before closing.`;
  }

  return {
    rawBenchmarkPerQtl,
    qualityMultiplier,
    qualityAdjustmentPerQtl,
    adjustedMandiPerQtl,
    mandiGrossTotal,
    transportCostTotal,
    handlingCostTotal,
    mandiNetTotal,
    mandiNetPerQtl,
    traderNetTotal,
    netGainAtMandi,
    verdict,
    verdictTitle,
    verdictSummary,
    breakEvenTraderPerQtl,
  };
}
