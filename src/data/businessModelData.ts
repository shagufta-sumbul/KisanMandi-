export interface BusinessSection {
  id: string;
  number: string;
  title: string;
  subtitle: string;
}

export const VALUE_PROP_FARMER = [
  {
    dimension: "Customer Jobs",
    farmer: "Decide in under 60 seconds at harvest whether to sell to a village trader (bepari), haul to a district mandi, or dry/store for 2–4 weeks.",
    ecosystem: "FPOs & PACS need aggregate lot pricing and quality data; institutional buyers need predictable grade-sorted supply without middleman friction.",
  },
  {
    dimension: "Core Pains Solved",
    farmer: "Price opacity (10–22% village-gate discount), surprise moisture/weight cuts, wasted tractor trips when mandi rates dip, and dead mobile data in fields.",
    ecosystem: "High aggregation cost across fragmented 0.4 ha Bihar holdings, inconsistent moisture levels in maize/paddy, and idle cold-storage capacity.",
  },
  {
    dimension: "Measurable Gains",
    farmer: "Clear net take-home in INR after transport and mandi fees, confident counter-offer scripts, and zero-cost offline access on basic Android phones.",
    ecosystem: "Verified digital lot origination for FPOs, pre-booked storage occupancy for warehouse operators, and higher-ticket rural UPI/crop-loan demand.",
  },
];

export const BEACHHEAD_CLUSTERS = [
  {
    cluster: "Seemanchal & Kosi Maize–Makhana Belt",
    districts: "Purnia, Katihar, Araria, Darbhanga",
    whyFirst: "High cash-crop value density (Makhana INR 20k+/qtl, Rabi Maize at Gulabbagh Asia-scale hub) where a 5% pricing mistake costs INR 3,000–12,000 per farmer.",
    primaryBuyer: "FPOs, Makhana processing clusters, and Gulabbagh aggregators.",
  },
  {
    cluster: "Central & South Bihar Grain–Potato Belt",
    districts: "Patna, Nalanda, Muzaffarpur, Gaya",
    whyFirst: "Dense Potato cold-storage corridors and active Paddy/Wheat PACS procurement where farmers weigh immediate sale vs. 30–60 day cold/warehouse holding.",
    primaryBuyer: "Cold storage operators, regional flour/rice mills, and rural agri-input dealers.",
  },
];

export const REVENUE_STREAMS = [
  {
    stream: "FPO & PACS SaaS License",
    payer: "FPOs, PACS, Rural Cooperatives",
    pricing: "INR 1,500 – 3,500 / month per FPO (covers 300–1,000 member farmers)",
    unitEconomics: "INR 24,000 avg ACV; CAC INR 4,500 via JEEViKA/NABARD FPO federations; 5.3x LTV:CAC over 18 months.",
  },
  {
    stream: "Verified Buyer Trade Facilitation",
    payer: "Licensed Mandi Aggregators, Mills, Exporters",
    pricing: "0.5% – 1.0% facilitation fee on matched bulk lots (INR 12–25/qtl on grain; INR 120–180/qtl on Makhana)",
    unitEconomics: "Zero fee to farmers. Avg 50-qtl aggregated FPO lot generates INR 750–2,500 net revenue.",
  },
  {
    stream: "Cold Storage & Warehouse Booking Lead Fee",
    payer: "Private Cold Storages & WDRA Warehouses",
    pricing: "INR 25 – 40 per quintal booked or INR 5,000/season priority listing",
    unitEconomics: "Converts farmer 'Hold & Store' advisory directly into pre-filled off-peak storage racks.",
  },
  {
    stream: "Agri-Input & Rural Finance Partnerships + CSR Grants",
    payer: "NBFCs (warehouse-receipt loans), Seed/Fertilizer Brands, NABARD/BRLPS Pilots",
    pricing: "INR 300–600 per qualified credit/storage-loan lead; INR 5–15L institutional district pilot grants",
    unitEconomics: "Funds initial 6-month district rate collection & offline SMS/WhatsApp sync infrastructure.",
  },
];

export const GTM_CHANNELS = [
  {
    channel: "FPO & JEEViKA Didi / Lakhpati Networks",
    tactic: "Equip FPO managers with bulk lot calculators; farmers adopt the zero-data web app via FPO WhatsApp broadcast groups.",
    seasonLoop: "Pre-Kharif (Oct) and Pre-Rabi (Mar) village pricing camps.",
  },
  {
    channel: "Agri-Input & Khad-Beej Shop Counter QR",
    tactic: "Weatherproof rate-check posters at block-level fertilizer/seed shops where farmers already visit on market days.",
    seasonLoop: "Re-engages growers during sowing (input buying) and harvest (sale).",
  },
  {
    channel: "Mandi Gate & PACS Weighbridge Demos",
    tactic: "Village Youth Ambassadors (Krishi Mitras) run 30-second live net-profit comparisons outside Gulabbagh, Ahiyapur, and Fatuha gates.",
    seasonLoop: "Word-of-mouth viral proof when one farmer recovers INR 800–2,000 extra on a single trolley.",
  },
  {
    channel: "Low-Bandwidth PWA + Offline Share",
    tactic: "Under-200KB installable web bundle cached locally; works offline in fields and syncs rates whenever the farmer hits a 2G/4G pocket.",
    seasonLoop: "7-day cached price alerts and seasonal harvest checklists across Kharif, Rabi, and Zaid.",
  },
];

export const RISK_MITIGATIONS = [
  {
    risk: "Stale or Inaccurate Mandi Rates",
    impact: "Farmers lose trust immediately if quoted mandi prices differ widely from actual auction rates.",
    mitigation: "Triangulate Agmarknet/e-NAM feeds with 2 verified FPO/trader spot check-ins per hub daily; show min-max band and exact timestamp instead of single false precision.",
  },
  {
    risk: "Local Trader & Middleman Pushback",
    impact: "Village beparis may discourage farmers from using price-comparison apps.",
    mitigation: "Position tool as transparent quality-and-transport math rather than anti-trader; onboard compliant regional aggregators as verified buyers for pre-sorted, dry lots.",
  },
  {
    risk: "Seasonal Revenue Lumpiness (Kharif/Rabi Peaks)",
    impact: "Transaction fees spike in Nov–Jan and Apr–Jun but drop during mid-season growing months.",
    mitigation: "Anchor baseline cashflow on annual FPO SaaS subscriptions and CSR/institutional grants; cross-sell Potato/Maize storage and input planning in off-peak months.",
  },
  {
    risk: "Dead Zones & Low-End Smartphone Limits",
    impact: "AI API calls fail in fields with 2G/zero signal or 1GB-RAM Android phones.",
    mitigation: "Dual-engine architecture: instant local rule-engine advisory + cached rates offline, upgrading seamlessly to Gemini AI when signal returns.",
  },
];

export const ROADMAP_PHASES = [
  {
    phase: "Phase 1: Hackathon MVP (Weeks 1–4)",
    scope: "Offline-cached 5-hub x 5-crop Bihar price board, net-profit calculator with moisture/hauling math, and hybrid Gemini + offline rule advisor.",
    kpis: "Under 250KB first load · 100% offline calculation parity · 30 field usability tests with Bihar farmers/students.",
  },
  {
    phase: "Phase 2: 6-Month District Pilot (Months 2–6)",
    scope: "Partner with 10 FPOs across Purnia (Maize/Makhana) and Patna/Nalanda (Paddy/Potato); integrate daily mandi rate feeds + WhatsApp/SMS digest sync.",
    kpis: "2,500+ active farmers · 10 paying FPO pilots (INR 15k–25k MRR) · Avg INR 1,200+ net gain per sold lot.",
  },
  {
    phase: "Phase 3: Bihar Scale & Ecosystem (Months 7–18)",
    scope: "Expand to 25 Bihar districts; launch verified institutional buyer lot-matching and cold-storage pre-booking commissions.",
    kpis: "120+ FPOs · 35,000+ smallholder users · INR 18–25L monthly GMV facilitated · Positive contribution margin.",
  },
];
