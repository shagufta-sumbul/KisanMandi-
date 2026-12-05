export enum CropId {
  PADDY = "paddy",
  WHEAT = "wheat",
  MAIZE = "maize",
  POTATO = "potato",
  MAKHANA = "makhana",
}

export enum HubId {
  PATNA = "patna",
  MUZAFFARPUR = "muzaffarpur",
  GAYA = "gaya",
  BHAGALPUR = "bhagalpur",
  PURNIA = "purnia",
}

export enum MoistureGrade {
  GRADE_A = "grade_a",
  STANDARD = "standard",
  HIGH_MOISTURE = "high_moisture",
}

export enum TransportMode {
  E_RICKSHAW = "e_rickshaw",
  TRACTOR = "tractor",
  PICKUP = "pickup",
  CUSTOM = "custom",
}

export interface HubCropRate {
  hubId: HubId;
  cropId: CropId;
  benchmarkPerQtl: number;
  minPerQtl: number;
  maxPerQtl: number;
  trend7d: "up" | "steady" | "down";
  trendPct: number;
  mandiName: string;
}

export interface CropProfile {
  id: CropId;
  name: string;
  localName: string;
  season: "Kharif" | "Rabi" | "Annual";
  mspPerQtl: number | null;
  handlingFeePerQtl: number;
  defaultVillageDiscountPct: number;
  idealMoistureLabel: string;
  ambientShelfLifeDays: number;
  coldStorageRecommended: boolean;
  storageSummary: string;
}

export interface HubProfile {
  id: HubId;
  district: string;
  mandiLabel: string;
  specialtyCrops: CropId[];
}

export interface ProfitInputs {
  cropId: CropId;
  hubId: HubId;
  quantityQuintals: number;
  moistureGrade: MoistureGrade;
  transportMode: TransportMode;
  customTransportCost: number;
  traderOfferPerQtl: number;
}

export type DecisionVerdict = "SELL_AT_MANDI" | "NEGOTIATE_TRADER" | "HOLD_AND_DRY";

export interface ProfitBreakdown {
  rawBenchmarkPerQtl: number;
  qualityMultiplier: number;
  qualityAdjustmentPerQtl: number;
  adjustedMandiPerQtl: number;
  mandiGrossTotal: number;
  transportCostTotal: number;
  handlingCostTotal: number;
  mandiNetTotal: number;
  mandiNetPerQtl: number;
  traderNetTotal: number;
  netGainAtMandi: number;
  verdict: DecisionVerdict;
  verdictTitle: string;
  verdictSummary: string;
  breakEvenTraderPerQtl: number;
}

export interface AdvisorPayload {
  recommendedAction: string;
  targetCounterOfferPerQtl: number;
  negotiationScript: string;
  storageAdvice: string;
  qualityChecklist: string[];
}

export interface AdvisorResult {
  source: "gemini" | "offline_rules";
  modelLabel: string;
  generatedAt: string;
  advice: AdvisorPayload;
}

export interface SavedLotRecord {
  id: string;
  savedAt: string;
  cropName: string;
  hubDistrict: string;
  quantityQuintals: number;
  moistureLabel: string;
  traderOfferPerQtl: number;
  mandiNetTotal: number;
  traderNetTotal: number;
  netGainAtMandi: number;
  verdictTitle: string;
}
