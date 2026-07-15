// Reference crop data approximating the well-known crop-recommendation
// dataset (N, P, K, temperature, humidity, pH, rainfall per crop). Used both
// to answer /crops lookups and as the generative basis for the synthetic
// training dataset in cropEngine.ts, per the "generate a realistic sample
// dataset if the real one is unavailable" requirement.

export interface CropProfile {
  name: string;
  // Ideal centroid values
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
  // Natural spread used to generate synthetic samples / compatibility scoring
  stdDev: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    temperature: number;
    humidity: number;
    ph: number;
    rainfall: number;
  };
  season: string;
  waterRequirement: string;
  fertilizerSuggestion: string;
  cultivationTips: string;
  expectedYield: string;
  farmingPractices: string;
}

function std(nitrogen: number, phosphorus: number, potassium: number, temperature: number, humidity: number, ph: number, rainfall: number) {
  return { nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall };
}

export const CROP_PROFILES: CropProfile[] = [
  {
    name: "Rice",
    nitrogen: 80, phosphorus: 47, potassium: 40, temperature: 23.7, humidity: 82, ph: 6.4, rainfall: 236,
    stdDev: std(14, 10, 10, 2.5, 6, 0.5, 40),
    season: "Kharif (monsoon)",
    waterRequirement: "Very high -- standing water for most of the growth cycle",
    fertilizerSuggestion: "Split application of urea with a balanced NPK basal dose; add zinc sulphate on deficient soils",
    cultivationTips: "Puddle the field before transplanting, maintain 5cm standing water during vegetative stage, and drain two weeks before harvest",
    expectedYield: "4-6 tonnes/hectare under good management",
    farmingPractices: "Transplanting into puddled fields, System of Rice Intensification (SRI) for water savings, integrated pest management for stem borer",
  },
  {
    name: "Maize",
    nitrogen: 78, phosphorus: 48, potassium: 20, temperature: 22.4, humidity: 65, ph: 6.2, rainfall: 85,
    stdDev: std(16, 10, 6, 3, 8, 0.5, 25),
    season: "Kharif and Rabi (dual season)",
    waterRequirement: "Moderate -- critical at tasseling and grain-filling stages",
    fertilizerSuggestion: "High nitrogen demand; apply in 3 splits alongside phosphorus and potassium basal dressing",
    cultivationTips: "Maintain plant spacing of 60x20cm, control weeds in the first 30 days, scout for fall armyworm",
    expectedYield: "5-8 tonnes/hectare for hybrid varieties",
    farmingPractices: "Ridge and furrow planting, zero-tillage where soil allows, crop rotation with legumes",
  },
  {
    name: "Chickpea",
    nitrogen: 40, phosphorus: 67, potassium: 80, temperature: 18.9, humidity: 16.9, ph: 7.3, rainfall: 80,
    stdDev: std(8, 12, 12, 2.5, 6, 0.4, 20),
    season: "Rabi (winter)",
    waterRequirement: "Low -- drought tolerant, 2-3 irrigations sufficient",
    fertilizerSuggestion: "Minimal nitrogen (it fixes its own); focus on phosphorus and potassium at sowing",
    cultivationTips: "Sow on residual moisture, avoid waterlogging, inoculate seed with Rhizobium culture",
    expectedYield: "1.5-2.5 tonnes/hectare",
    farmingPractices: "Line sowing with seed drill, intercropping with mustard, minimal tillage",
  },
  {
    name: "Kidney Beans",
    nitrogen: 20, phosphorus: 67, potassium: 20, temperature: 20.1, humidity: 21.6, ph: 5.75, rainfall: 105,
    stdDev: std(6, 12, 6, 2.5, 6, 0.4, 25),
    season: "Rabi / cool season",
    waterRequirement: "Moderate, sensitive to both drought and waterlogging",
    fertilizerSuggestion: "Light nitrogen starter dose with generous phosphorus for root and nodule development",
    cultivationTips: "Well-drained loamy soil, avoid frost during flowering, stake climbing varieties",
    expectedYield: "1.2-2 tonnes/hectare",
    farmingPractices: "Raised bed planting for drainage, crop rotation to break disease cycles",
  },
  {
    name: "Pigeon Peas",
    nitrogen: 21, phosphorus: 67, potassium: 20, temperature: 27.7, humidity: 48.1, ph: 5.79, rainfall: 149,
    stdDev: std(6, 12, 6, 3, 10, 0.4, 30),
    season: "Kharif (long duration)",
    waterRequirement: "Low to moderate -- deep roots tolerate dry spells",
    fertilizerSuggestion: "Low nitrogen requirement, apply phosphorus at sowing for nodulation",
    cultivationTips: "Wide spacing to allow branching, intercrop with cereals, prune after first flush for ratoon crop",
    expectedYield: "0.8-1.5 tonnes/hectare",
    farmingPractices: "Intercropping with sorghum or groundnut, minimal irrigation, staggered sowing",
  },
  {
    name: "Moth Beans",
    nitrogen: 21, phosphorus: 48, potassium: 20, temperature: 28.2, humidity: 53.2, ph: 6.85, rainfall: 51,
    stdDev: std(6, 10, 6, 3, 10, 0.4, 15),
    season: "Kharif (arid zones)",
    waterRequirement: "Very low -- highly drought tolerant",
    fertilizerSuggestion: "Minimal fertilizer needed; light phosphorus boost improves pod set",
    cultivationTips: "Sow in sandy loam soils, thrives with minimal input, good cover crop for arid regions",
    expectedYield: "0.4-0.8 tonnes/hectare",
    farmingPractices: "Broadcast sowing on residual monsoon moisture, mixed cropping with pearl millet",
  },
  {
    name: "Mung Bean",
    nitrogen: 21, phosphorus: 47, potassium: 20, temperature: 28.5, humidity: 85.5, ph: 6.7, rainfall: 48,
    stdDev: std(6, 10, 6, 3, 8, 0.4, 15),
    season: "Summer / Kharif short-duration",
    waterRequirement: "Low, 2-3 light irrigations",
    fertilizerSuggestion: "Starter nitrogen dose plus phosphorus; avoid excess nitrogen which delays maturity",
    cultivationTips: "Short 60-70 day cycle, ideal catch crop between main seasons, harvest in 2-3 pickings",
    expectedYield: "0.6-1 tonne/hectare",
    farmingPractices: "Line sowing, seed treatment with Rhizobium, timely weeding at 20-25 days",
  },
  {
    name: "Black Gram",
    nitrogen: 40, phosphorus: 67, potassium: 19, temperature: 29.7, humidity: 65.1, ph: 7.13, rainfall: 68,
    stdDev: std(8, 12, 6, 3, 8, 0.4, 18),
    season: "Kharif and Rabi",
    waterRequirement: "Low to moderate",
    fertilizerSuggestion: "Modest nitrogen starter with phosphorus-heavy basal dose",
    cultivationTips: "Sensitive to waterlogging, ensure good drainage, control yellow mosaic virus vectors",
    expectedYield: "0.6-1 tonne/hectare",
    farmingPractices: "Ridge planting for drainage, timely sowing to escape terminal heat",
  },
  {
    name: "Lentil",
    nitrogen: 19, phosphorus: 68, potassium: 19, temperature: 24.5, humidity: 64.8, ph: 6.9, rainfall: 46,
    stdDev: std(6, 12, 6, 2.5, 8, 0.4, 15),
    season: "Rabi (winter)",
    waterRequirement: "Low -- relies mostly on residual soil moisture",
    fertilizerSuggestion: "Low nitrogen, phosphorus-rich basal fertilizer for nodulation",
    cultivationTips: "Sow early in the Rabi window, avoid excess irrigation, rotate with cereals",
    expectedYield: "1-1.5 tonnes/hectare",
    farmingPractices: "Zero-till sowing after rice harvest, seed treatment with fungicide",
  },
  {
    name: "Pomegranate",
    nitrogen: 19, phosphorus: 18, potassium: 40, temperature: 21.8, humidity: 90, ph: 6.4, rainfall: 107,
    stdDev: std(6, 6, 10, 3, 6, 0.4, 25),
    season: "Perennial, fruits twice a year",
    waterRequirement: "Moderate, drip irrigation preferred",
    fertilizerSuggestion: "Balanced NPK with micronutrients (boron, zinc) during fruit development",
    cultivationTips: "Prune annually for airflow, protect from fruit borer, mulch to conserve moisture",
    expectedYield: "10-15 tonnes/hectare at maturity",
    farmingPractices: "Drip irrigation with fertigation, canopy management, bagging fruit to prevent pest damage",
  },
  {
    name: "Banana",
    nitrogen: 100, phosphorus: 82, potassium: 50, temperature: 27.4, humidity: 80.4, ph: 5.98, rainfall: 104,
    stdDev: std(15, 12, 12, 2.5, 6, 0.4, 25),
    season: "Perennial, year-round planting",
    waterRequirement: "High -- consistent moisture throughout growth",
    fertilizerSuggestion: "Heavy potassium and nitrogen feeder; apply in monthly split doses",
    cultivationTips: "Remove suckers regularly, prop up plants before bunching, mulch heavily",
    expectedYield: "40-60 tonnes/hectare",
    farmingPractices: "Tissue-culture planting material, drip fertigation, bunch covering for quality",
  },
  {
    name: "Mango",
    nitrogen: 20, phosphorus: 27, potassium: 30, temperature: 31.2, humidity: 50.2, ph: 5.77, rainfall: 95,
    stdDev: std(6, 8, 8, 3, 10, 0.4, 25),
    season: "Perennial, flowers in winter/spring",
    waterRequirement: "Moderate, reduce irrigation before flowering to induce bloom",
    fertilizerSuggestion: "Balanced NPK with emphasis on potassium for fruit quality",
    cultivationTips: "Prune after harvest, manage flowering with paclobutrazol where appropriate, control fruit fly",
    expectedYield: "8-12 tonnes/hectare at maturity",
    farmingPractices: "High-density planting, canopy management, integrated pest management for hoppers",
  },
  {
    name: "Grapes",
    nitrogen: 23, phosphorus: 132, potassium: 200, temperature: 23.8, humidity: 81.9, ph: 6.03, rainfall: 69,
    stdDev: std(6, 15, 20, 2.5, 6, 0.4, 18),
    season: "Perennial, pruned twice yearly",
    waterRequirement: "Moderate, drip irrigation with careful scheduling around bud break",
    fertilizerSuggestion: "Very high potassium and phosphorus demand for bunch quality",
    cultivationTips: "Train on trellis systems, canopy thinning for sunlight penetration, manage powdery mildew",
    expectedYield: "20-25 tonnes/hectare",
    farmingPractices: "Trellis training, deficit irrigation for sugar concentration, bunch thinning",
  },
  {
    name: "Watermelon",
    nitrogen: 99, phosphorus: 17, potassium: 50, temperature: 25.6, humidity: 85.2, ph: 6.5, rainfall: 51,
    stdDev: std(15, 6, 12, 2.5, 6, 0.4, 15),
    season: "Summer",
    waterRequirement: "Moderate, reduce sharply near harvest to concentrate sugars",
    fertilizerSuggestion: "High nitrogen early, shift to potassium during fruit development",
    cultivationTips: "Wide vine spacing, black plastic mulch for warmth, hand-pollinate in low-bee conditions",
    expectedYield: "25-35 tonnes/hectare",
    farmingPractices: "Mulched raised beds, drip irrigation, fruit rotation to avoid soil contact rot",
  },
  {
    name: "Muskmelon",
    nitrogen: 100, phosphorus: 17, potassium: 50, temperature: 28.7, humidity: 92.3, ph: 6.36, rainfall: 24,
    stdDev: std(15, 6, 12, 2.5, 5, 0.4, 10),
    season: "Summer",
    waterRequirement: "Moderate, sensitive to overwatering near ripening",
    fertilizerSuggestion: "Nitrogen-heavy early growth, potassium boost for sweetness during fruiting",
    cultivationTips: "Prune to 2-3 fruits per vine for size, stake or trellis to save space",
    expectedYield: "15-25 tonnes/hectare",
    farmingPractices: "Plastic mulching, drip fertigation, protected cultivation in cooler climates",
  },
  {
    name: "Apple",
    nitrogen: 20, phosphorus: 135, potassium: 200, temperature: 22.6, humidity: 92.3, ph: 5.93, rainfall: 113,
    stdDev: std(6, 15, 20, 2.5, 5, 0.4, 20),
    season: "Perennial, temperate/hill climate",
    waterRequirement: "Moderate, requires winter chilling hours for fruit set",
    fertilizerSuggestion: "Phosphorus and potassium heavy for root and fruit development",
    cultivationTips: "Requires cross-pollinator varieties nearby, prune for open canopy, manage scab disease",
    expectedYield: "15-25 tonnes/hectare at maturity",
    farmingPractices: "High-density dwarf rootstocks, integrated disease management, hail netting",
  },
  {
    name: "Orange",
    nitrogen: 19, phosphorus: 16, potassium: 10, temperature: 22.8, humidity: 92.2, ph: 7.02, rainfall: 110,
    stdDev: std(6, 5, 4, 2.5, 5, 0.4, 20),
    season: "Perennial, citrus climate",
    waterRequirement: "Moderate, sensitive to both drought and waterlogging",
    fertilizerSuggestion: "Balanced NPK with micronutrients (zinc, iron) to prevent chlorosis",
    cultivationTips: "Ensure good drainage, protect from frost, manage citrus canker and psyllids",
    expectedYield: "15-20 tonnes/hectare",
    farmingPractices: "Basin irrigation or drip, regular canopy pruning, integrated pest management",
  },
  {
    name: "Papaya",
    nitrogen: 50, phosphorus: 59, potassium: 50, temperature: 33.7, humidity: 92.4, ph: 6.74, rainfall: 142,
    stdDev: std(10, 10, 10, 2.5, 5, 0.4, 25),
    season: "Perennial, tropical climate",
    waterRequirement: "High, consistent moisture but not waterlogged",
    fertilizerSuggestion: "Balanced NPK in monthly splits, responds well to organic manure",
    cultivationTips: "Plant on raised mounds for drainage, remove male plants to balance sex ratio, stake young plants",
    expectedYield: "40-60 tonnes/hectare",
    farmingPractices: "Raised bed cultivation, drip fertigation, ring weeding to protect shallow roots",
  },
  {
    name: "Coconut",
    nitrogen: 22, phosphorus: 17, potassium: 30, temperature: 27.4, humidity: 94.8, ph: 5.98, rainfall: 176,
    stdDev: std(6, 5, 8, 2, 4, 0.4, 25),
    season: "Perennial, coastal tropical climate",
    waterRequirement: "High, thrives with year-round rainfall or irrigation",
    fertilizerSuggestion: "Potassium and chlorine responsive; apply organic manure with NPK annually",
    cultivationTips: "Wide spacing (7.5m), intercrop with cocoa or banana, manage rhinoceros beetle",
    expectedYield: "80-120 nuts/palm/year at maturity",
    farmingPractices: "Basin irrigation, husk mulching, intercropping for land-use efficiency",
  },
  {
    name: "Cotton",
    nitrogen: 118, phosphorus: 46, potassium: 20, temperature: 23.99, humidity: 80, ph: 6.9, rainfall: 80,
    stdDev: std(18, 10, 6, 2.5, 6, 0.4, 20),
    season: "Kharif",
    waterRequirement: "Moderate to high, critical during boll development",
    fertilizerSuggestion: "High nitrogen demand split across the season, phosphorus at sowing",
    cultivationTips: "Wide row spacing, monitor for bollworm, defoliate before mechanical picking",
    expectedYield: "1.5-2.5 tonnes/hectare (seed cotton)",
    farmingPractices: "Bt cotton varieties, integrated pest management, drip irrigation on water-scarce land",
  },
  {
    name: "Jute",
    nitrogen: 78, phosphorus: 47, potassium: 40, temperature: 24.9, humidity: 79.6, ph: 6.7, rainfall: 175,
    stdDev: std(14, 10, 10, 2.5, 6, 0.4, 30),
    season: "Kharif (monsoon)",
    waterRequirement: "High, thrives in waterlogged low-lying fields",
    fertilizerSuggestion: "Nitrogen-heavy with modest phosphorus and potassium",
    cultivationTips: "Dense sowing for fine fibre, retting in clean water after harvest, weed early",
    expectedYield: "2.5-3 tonnes/hectare (dry fibre)",
    farmingPractices: "Line sowing, controlled retting, rotation with rice",
  },
  {
    name: "Coffee",
    nitrogen: 101, phosphorus: 28, potassium: 30, temperature: 25.5, humidity: 58.9, ph: 6.8, rainfall: 159,
    stdDev: std(15, 8, 8, 2.5, 8, 0.4, 30),
    season: "Perennial, shade-grown highland crop",
    waterRequirement: "Moderate, well-distributed rainfall with a dry spell to induce flowering",
    fertilizerSuggestion: "Balanced NPK with micronutrients; organic mulch improves soil structure",
    cultivationTips: "Grow under shade trees, prune for airflow, manage berry borer",
    expectedYield: "1-1.5 tonnes/hectare (clean coffee)",
    farmingPractices: "Shade-grown agroforestry systems, selective hand-picking, wet or dry processing",
  },
];

export const CROP_NAMES = CROP_PROFILES.map((c) => c.name);

export function findCropProfile(name: string): CropProfile | undefined {
  const normalized = name.trim().toLowerCase();
  return CROP_PROFILES.find((c) => c.name.toLowerCase() === normalized);
}
