import { getCropById, getHubById } from "../data/biharMandiData";
import {
  AdvisorResult,
  MoistureGrade,
  ProfitBreakdown,
  ProfitInputs,
} from "../types/mandi";

export function generateOfflineRuleAdvice(
  inputs: ProfitInputs,
  breakdown: ProfitBreakdown
): AdvisorResult {
  const crop = getCropById(inputs.cropId);
  const hub = getHubById(inputs.hubId);
  const gapPerQtl = breakdown.mandiNetPerQtl - inputs.traderOfferPerQtl;

  const targetCounterOfferPerQtl =
    gapPerQtl > 0
      ? Math.round(inputs.traderOfferPerQtl + Math.max(gapPerQtl * 0.75, 40))
      : Math.max(inputs.traderOfferPerQtl, breakdown.adjustedMandiPerQtl - 40);

  let recommendedAction = "Negotiate Trader Higher";
  if (inputs.moistureGrade === MoistureGrade.HIGH_MOISTURE && !crop.coldStorageRecommended) {
    recommendedAction = "Dry Crop Before Sale";
  } else if (breakdown.netGainAtMandi >= 500) {
    recommendedAction = `Sell at ${hub.district} Mandi`;
  } else if (breakdown.netGainAtMandi <= 0) {
    recommendedAction = "Accept After Weight Check";
  }

  const negotiationScript =
    gapPerQtl > 25
      ? `"Today's ${hub.district} mandi benchmark for ${crop.name} is INR ${breakdown.rawBenchmarkPerQtl}/qtl. After transport, my net mandi rate is INR ${breakdown.mandiNetPerQtl}/qtl — if you can match INR ${targetCounterOfferPerQtl}/qtl with digital weighing and same-day payment, we can close here."`
      : `"Your rate of INR ${inputs.traderOfferPerQtl}/qtl is close to my ${hub.district} net rate of INR ${breakdown.mandiNetPerQtl}/qtl. Let us verify moisture and weigh on an electronic scale for spot UPI/cash settlement."`;

  let storageAdvice = crop.storageSummary;
  if (inputs.moistureGrade === MoistureGrade.HIGH_MOISTURE) {
    storageAdvice = crop.coldStorageRecommended
      ? `${crop.name} with fresh moisture cannot be stored safely in warm rooms. Sort bruised produce immediately and move healthy lots to cold storage or sell within 5 days.`
      : `High moisture triggers an INR ${Math.abs(breakdown.qualityAdjustmentPerQtl)}/qtl cut today. Sun-dry on tarpaulin for 24-48 hours (${crop.idealMoistureLabel}) before weighing or bagging.`;
  }

  const qualityChecklist = [
    `Verify digital weighbridge / electronic scale zero reading before loading ${inputs.quantityQuintals} qtl.`,
    `Confirm ${crop.idealMoistureLabel} to avoid surprise moisture cuts at final settlement.`,
    crop.mspPerQtl
      ? `Check nearby PACS / FPO center if ${crop.name} offer sits below MSP (INR ${crop.mspPerQtl}/qtl).`
      : `Separate broken or discoloured lot portions so buyers pay full Grade-A price on clean bags.`,
  ];

  return {
    source: "offline_rules",
    modelLabel: "Offline Rule Engine",
    generatedAt: new Date().toISOString(),
    advice: {
      recommendedAction,
      targetCounterOfferPerQtl,
      negotiationScript,
      storageAdvice,
      qualityChecklist,
    },
  };
}
