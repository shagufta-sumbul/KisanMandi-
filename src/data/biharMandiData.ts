import { CropId, CropProfile, HubCropRate, HubId, HubProfile, MoistureGrade, TransportMode } from "../types/mandi";

export const CROPS: CropProfile[] = [
  {
    id: CropId.PADDY,
    name: "Paddy",
    localName: "Dhaan (Common)",
    season: "Kharif",
    mspPerQtl: 2300,
    handlingFeePerQtl: 35,
    defaultVillageDiscountPct: 12,
    idealMoistureLabel: "Under 17% moisture",
    ambientShelfLifeDays: 90,
    coldStorageRecommended: false,
    storageSummary: "Dry on clean tarpaulin to <17% moisture; store in airtight hermetic or raised jute bags away from damp floors.",
  },
  {
    id: CropId.WHEAT,
    name: "Wheat",
    localName: "Gehun",
    season: "Rabi",
    mspPerQtl: 2425,
    handlingFeePerQtl: 35,
    defaultVillageDiscountPct: 10,
    idealMoistureLabel: "Under 12% moisture",
    ambientShelfLifeDays: 150,
    coldStorageRecommended: false,
    storageSummary: "Sun-dry for 2 days to below 12% moisture; use neem-leaf layered bins or PACS warehouse receipts if rates are weak.",
  },
  {
    id: CropId.MAIZE,
    name: "Maize",
    localName: "Makka (Rabi/Kharif)",
    season: "Rabi",
    mspPerQtl: 2225,
    handlingFeePerQtl: 40,
    defaultVillageDiscountPct: 14,
    idealMoistureLabel: "Under 14% moisture",
    ambientShelfLifeDays: 60,
    coldStorageRecommended: false,
    storageSummary: "High-moisture maize attracts steep cuts and aflatoxin risk. Drying to 14% recovers INR 150-220/qtl within 48 hours.",
  },
  {
    id: CropId.POTATO,
    name: "Potato",
    localName: "Aloo (Table/Jyoti)",
    season: "Rabi",
    mspPerQtl: null,
    handlingFeePerQtl: 50,
    defaultVillageDiscountPct: 18,
    idealMoistureLabel: "Dry skin, sorted size",
    ambientShelfLifeDays: 14,
    coldStorageRecommended: true,
    storageSummary: "Do not hold uncooled beyond 10-14 days. Cure in shade for 5 days, grade damaged tubers out, or book cold-storage racks.",
  },
  {
    id: CropId.MAKHANA,
    name: "Makhana",
    localName: "Foxnut Popped / Lava",
    season: "Annual",
    mspPerQtl: null,
    handlingFeePerQtl: 120,
    defaultVillageDiscountPct: 16,
    idealMoistureLabel: "Crisp <10% moisture",
    ambientShelfLifeDays: 120,
    coldStorageRecommended: false,
    storageSummary: "Moisture ruins puff crispness fast. Seal in thick double-polythene lined bags; size-grading (4-Suta vs 5-Suta) boosts margins.",
  },
];

export const HUBS: HubProfile[] = [
  {
    id: HubId.PATNA,
    district: "Patna",
    mandiLabel: "Musallahpur / Fatuha Hub",
    specialtyCrops: [CropId.PADDY, CropId.WHEAT, CropId.POTATO],
  },
  {
    id: HubId.MUZAFFARPUR,
    district: "Muzaffarpur",
    mandiLabel: "Bazar Samiti AhiaPur",
    specialtyCrops: [CropId.MAIZE, CropId.POTATO, CropId.WHEAT],
  },
  {
    id: HubId.GAYA,
    district: "Gaya",
    mandiLabel: "Chandauti / Tekari Mandi",
    specialtyCrops: [CropId.PADDY, CropId.WHEAT, CropId.POTATO],
  },
  {
    id: HubId.BHAGALPUR,
    district: "Bhagalpur",
    mandiLabel: "Naugachhia / Sabour Hub",
    specialtyCrops: [CropId.MAIZE, CropId.PADDY, CropId.WHEAT],
  },
  {
    id: HubId.PURNIA,
    district: "Purnia",
    mandiLabel: "Gulabbagh Mandi",
    specialtyCrops: [CropId.MAIZE, CropId.MAKHANA, CropId.PADDY],
  },
];

export const BASELINE_MANDI_RATES: HubCropRate[] = [
  // Patna
  { hubId: HubId.PATNA, cropId: CropId.PADDY, benchmarkPerQtl: 2260, minPerQtl: 2140, maxPerQtl: 2340, trend7d: "up", trendPct: 2.3, mandiName: "Fatuha / Patna" },
  { hubId: HubId.PATNA, cropId: CropId.WHEAT, benchmarkPerQtl: 2510, minPerQtl: 2400, maxPerQtl: 2620, trend7d: "up", trendPct: 1.8, mandiName: "Patna City Hub" },
  { hubId: HubId.PATNA, cropId: CropId.MAIZE, benchmarkPerQtl: 2180, minPerQtl: 2050, maxPerQtl: 2290, trend7d: "steady", trendPct: 0.4, mandiName: "Bihta / Patna" },
  { hubId: HubId.PATNA, cropId: CropId.POTATO, benchmarkPerQtl: 1480, minPerQtl: 1320, maxPerQtl: 1620, trend7d: "down", trendPct: -2.1, mandiName: "Musallahpur Hat" },
  { hubId: HubId.PATNA, cropId: CropId.MAKHANA, benchmarkPerQtl: 21500, minPerQtl: 19200, maxPerQtl: 23800, trend7d: "up", trendPct: 3.1, mandiName: "Patna Wholesale" },

  // Muzaffarpur
  { hubId: HubId.MUZAFFARPUR, cropId: CropId.PADDY, benchmarkPerQtl: 2210, minPerQtl: 2090, maxPerQtl: 2300, trend7d: "steady", trendPct: 0.5, mandiName: "Ahiyapur Mandi" },
  { hubId: HubId.MUZAFFARPUR, cropId: CropId.WHEAT, benchmarkPerQtl: 2460, minPerQtl: 2360, maxPerQtl: 2560, trend7d: "up", trendPct: 1.4, mandiName: "Ahiyapur Mandi" },
  { hubId: HubId.MUZAFFARPUR, cropId: CropId.MAIZE, benchmarkPerQtl: 2240, minPerQtl: 2100, maxPerQtl: 2360, trend7d: "up", trendPct: 2.9, mandiName: "Motipur / Muzaffarpur" },
  { hubId: HubId.MUZAFFARPUR, cropId: CropId.POTATO, benchmarkPerQtl: 1390, minPerQtl: 1240, maxPerQtl: 1520, trend7d: "steady", trendPct: 0.0, mandiName: "Ahiyapur Mandi" },
  { hubId: HubId.MUZAFFARPUR, cropId: CropId.MAKHANA, benchmarkPerQtl: 21900, minPerQtl: 19800, maxPerQtl: 24100, trend7d: "up", trendPct: 2.6, mandiName: "Darbhanga-Muz Corridor" },

  // Gaya
  { hubId: HubId.GAYA, cropId: CropId.PADDY, benchmarkPerQtl: 2240, minPerQtl: 2110, maxPerQtl: 2320, trend7d: "up", trendPct: 1.6, mandiName: "Chandauti Mandi" },
  { hubId: HubId.GAYA, cropId: CropId.WHEAT, benchmarkPerQtl: 2480, minPerQtl: 2380, maxPerQtl: 2580, trend7d: "steady", trendPct: 0.7, mandiName: "Tekari / Gaya" },
  { hubId: HubId.GAYA, cropId: CropId.MAIZE, benchmarkPerQtl: 2140, minPerQtl: 2010, maxPerQtl: 2240, trend7d: "steady", trendPct: 0.2, mandiName: "Chandauti Mandi" },
  { hubId: HubId.GAYA, cropId: CropId.POTATO, benchmarkPerQtl: 1440, minPerQtl: 1290, maxPerQtl: 1570, trend7d: "down", trendPct: -1.4, mandiName: "Gaya Bazar Samiti" },
  { hubId: HubId.GAYA, cropId: CropId.MAKHANA, benchmarkPerQtl: 21100, minPerQtl: 18900, maxPerQtl: 23000, trend7d: "steady", trendPct: 0.5, mandiName: "Gaya Wholesale" },

  // Bhagalpur
  { hubId: HubId.BHAGALPUR, cropId: CropId.PADDY, benchmarkPerQtl: 2195, minPerQtl: 2070, maxPerQtl: 2290, trend7d: "steady", trendPct: 0.8, mandiName: "Sabour / Bhagalpur" },
  { hubId: HubId.BHAGALPUR, cropId: CropId.WHEAT, benchmarkPerQtl: 2445, minPerQtl: 2340, maxPerQtl: 2550, trend7d: "up", trendPct: 1.1, mandiName: "Bhagalpur Mandi" },
  { hubId: HubId.BHAGALPUR, cropId: CropId.MAIZE, benchmarkPerQtl: 2290, minPerQtl: 2160, maxPerQtl: 2410, trend7d: "up", trendPct: 3.4, mandiName: "Naugachhia Maize Hub" },
  { hubId: HubId.BHAGALPUR, cropId: CropId.POTATO, benchmarkPerQtl: 1360, minPerQtl: 1220, maxPerQtl: 1490, trend7d: "down", trendPct: -1.8, mandiName: "Bhagalpur Hat" },
  { hubId: HubId.BHAGALPUR, cropId: CropId.MAKHANA, benchmarkPerQtl: 22100, minPerQtl: 20100, maxPerQtl: 24300, trend7d: "up", trendPct: 2.2, mandiName: "Bhagalpur Wholesale" },

  // Purnia
  { hubId: HubId.PURNIA, cropId: CropId.PADDY, benchmarkPerQtl: 2180, minPerQtl: 2050, maxPerQtl: 2280, trend7d: "steady", trendPct: 0.3, mandiName: "Gulabbagh Mandi" },
  { hubId: HubId.PURNIA, cropId: CropId.WHEAT, benchmarkPerQtl: 2420, minPerQtl: 2320, maxPerQtl: 2520, trend7d: "steady", trendPct: 0.6, mandiName: "Gulabbagh Mandi" },
  { hubId: HubId.PURNIA, cropId: CropId.MAIZE, benchmarkPerQtl: 2340, minPerQtl: 2210, maxPerQtl: 2460, trend7d: "up", trendPct: 4.1, mandiName: "Gulabbagh Maize Yard" },
  { hubId: HubId.PURNIA, cropId: CropId.POTATO, benchmarkPerQtl: 1340, minPerQtl: 1200, maxPerQtl: 1460, trend7d: "steady", trendPct: -0.4, mandiName: "Purnia Bazar" },
  { hubId: HubId.PURNIA, cropId: CropId.MAKHANA, benchmarkPerQtl: 22800, minPerQtl: 20800, maxPerQtl: 25200, trend7d: "up", trendPct: 3.8, mandiName: "Purnia Makhana Cluster" },
];

export const MOISTURE_OPTIONS: {
  id: MoistureGrade;
  label: string;
  detail: string;
  multiplier: number;
}[] = [
  {
    id: MoistureGrade.GRADE_A,
    label: "Dry / Grade A",
    detail: "Clean, sun-dried, sorted (+3%)",
    multiplier: 1.03,
  },
  {
    id: MoistureGrade.STANDARD,
    label: "Standard / Fair",
    detail: "Normal market quality (0%)",
    multiplier: 1.0,
  },
  {
    id: MoistureGrade.HIGH_MOISTURE,
    label: "High Moisture / Fresh",
    detail: "Wet or unsorted cut (-8%)",
    multiplier: 0.92,
  },
];

export const TRANSPORT_OPTIONS: {
  id: TransportMode;
  label: string;
  hint: string;
  baseFee: number;
  perQtlFee: number;
}[] = [
  {
    id: TransportMode.E_RICKSHAW,
    label: "E-Rickshaw / Tempo",
    hint: "Short haul (5-12 km)",
    baseFee: 150,
    perQtlFee: 30,
  },
  {
    id: TransportMode.TRACTOR,
    label: "Tractor Trolley",
    hint: "Block haul (12-25 km)",
    baseFee: 350,
    perQtlFee: 42,
  },
  {
    id: TransportMode.PICKUP,
    label: "Shared Pickup",
    hint: "District mandi (25-50 km)",
    baseFee: 450,
    perQtlFee: 58,
  },
  {
    id: TransportMode.CUSTOM,
    label: "Custom Cost",
    hint: "Enter exact INR",
    baseFee: 0,
    perQtlFee: 0,
  },
];

export function getCropById(cropId: CropId): CropProfile {
  return CROPS.find((c) => c.id === cropId) ?? CROPS[0];
}

export function getHubById(hubId: HubId): HubProfile {
  return HUBS.find((h) => h.id === hubId) ?? HUBS[0];
}

export function getRateForHubCrop(
  rates: HubCropRate[],
  hubId: HubId,
  cropId: CropId
): HubCropRate {
  return (
    rates.find((r) => r.hubId === hubId && r.cropId === cropId) ??
    BASELINE_MANDI_RATES[0]
  );
}
