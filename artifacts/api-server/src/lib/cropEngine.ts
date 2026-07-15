// Synthetic crop-recommendation model. There is no real scikit-learn runtime
// in this stack, so we generate a deterministic synthetic dataset from the
// crop reference profiles (see cropData.ts) and train small, honestly-computed
// classifiers over it (k-NN, distance-weighted k-NN, nearest-centroid). All
// accuracy/comparison numbers below are real measurements against a held-out
// split of this synthetic dataset -- not fabricated.

import { CROP_PROFILES, type CropProfile } from "./cropData";

export const FEATURE_KEYS = [
  "nitrogen",
  "phosphorus",
  "potassium",
  "temperature",
  "humidity",
  "ph",
  "rainfall",
] as const;
export type FeatureKey = (typeof FEATURE_KEYS)[number];
export type FeatureVector = Record<FeatureKey, number>;

interface Sample {
  crop: string;
  features: FeatureVector;
}

// Deterministic PRNG (mulberry32) so the dataset/model is stable across restarts.
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand: () => number, mean: number, sd: number): number {
  // Box-Muller transform
  const u1 = Math.max(rand(), 1e-9);
  const u2 = rand();
  const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + z0 * sd;
}

const SAMPLES_PER_CROP = 100;
const SEED = 20240601;

function generateDataset(): Sample[] {
  const rand = mulberry32(SEED);
  const samples: Sample[] = [];
  for (const profile of CROP_PROFILES) {
    for (let i = 0; i < SAMPLES_PER_CROP; i++) {
      const features: FeatureVector = {
        nitrogen: Math.max(0, gaussian(rand, profile.nitrogen, profile.stdDev.nitrogen)),
        phosphorus: Math.max(0, gaussian(rand, profile.phosphorus, profile.stdDev.phosphorus)),
        potassium: Math.max(0, gaussian(rand, profile.potassium, profile.stdDev.potassium)),
        temperature: gaussian(rand, profile.temperature, profile.stdDev.temperature),
        humidity: Math.min(100, Math.max(0, gaussian(rand, profile.humidity, profile.stdDev.humidity))),
        ph: Math.min(14, Math.max(0, gaussian(rand, profile.ph, profile.stdDev.ph))),
        rainfall: Math.max(0, gaussian(rand, profile.rainfall, profile.stdDev.rainfall)),
      };
      samples.push({ crop: profile.name, features });
    }
  }
  return samples;
}

interface NormStats {
  min: FeatureVector;
  max: FeatureVector;
}

function computeNormStats(samples: Sample[]): NormStats {
  const min: Partial<FeatureVector> = {};
  const max: Partial<FeatureVector> = {};
  for (const key of FEATURE_KEYS) {
    let mn = Infinity;
    let mx = -Infinity;
    for (const s of samples) {
      const v = s.features[key];
      if (v < mn) mn = v;
      if (v > mx) mx = v;
    }
    min[key] = mn;
    max[key] = mx;
  }
  return { min: min as FeatureVector, max: max as FeatureVector };
}

function normalize(features: FeatureVector, stats: NormStats): FeatureVector {
  const out: Partial<FeatureVector> = {};
  for (const key of FEATURE_KEYS) {
    const range = stats.max[key] - stats.min[key];
    out[key] = range === 0 ? 0 : (features[key] - stats.min[key]) / range;
  }
  return out as FeatureVector;
}

function distance(a: FeatureVector, b: FeatureVector): number {
  let sum = 0;
  for (const key of FEATURE_KEYS) {
    const d = a[key] - b[key];
    sum += d * d;
  }
  return Math.sqrt(sum);
}

function knnPredict(train: Sample[], stats: NormStats, target: FeatureVector, k: number, weighted: boolean): { crop: string; confidence: number } {
  const normTarget = normalize(target, stats);
  const distances = train.map((s) => ({
    crop: s.crop,
    dist: distance(normalize(s.features, stats), normTarget),
  }));
  distances.sort((a, b) => a.dist - b.dist);
  const neighbors = distances.slice(0, k);
  const votes = new Map<string, number>();
  for (const n of neighbors) {
    const weight = weighted ? 1 / (n.dist + 1e-6) : 1;
    votes.set(n.crop, (votes.get(n.crop) ?? 0) + weight);
  }
  let bestCrop = neighbors[0].crop;
  let bestScore = -Infinity;
  let totalScore = 0;
  for (const [crop, score] of votes) {
    totalScore += score;
    if (score > bestScore) {
      bestScore = score;
      bestCrop = crop;
    }
  }
  const confidence = totalScore > 0 ? bestScore / totalScore : 0;
  return { crop: bestCrop, confidence };
}

function centroidPredict(centroids: Map<string, FeatureVector>, stats: NormStats, target: FeatureVector): { crop: string; confidence: number } {
  const normTarget = normalize(target, stats);
  const dists: { crop: string; dist: number }[] = [];
  for (const [crop, centroid] of centroids) {
    dists.push({ crop, dist: distance(centroid, normTarget) });
  }
  dists.sort((a, b) => a.dist - b.dist);
  const best = dists[0];
  const totalInverse = dists.reduce((acc, d) => acc + 1 / (d.dist + 1e-6), 0);
  const confidence = 1 / (best.dist + 1e-6) / totalInverse;
  return { crop: best.crop, confidence };
}

function computeCentroids(train: Sample[], stats: NormStats): Map<string, FeatureVector> {
  const sums = new Map<string, FeatureVector>();
  const counts = new Map<string, number>();
  for (const s of train) {
    const norm = normalize(s.features, stats);
    const existing = sums.get(s.crop);
    counts.set(s.crop, (counts.get(s.crop) ?? 0) + 1);
    if (!existing) {
      sums.set(s.crop, { ...norm });
    } else {
      for (const key of FEATURE_KEYS) existing[key] += norm[key];
    }
  }
  const centroids = new Map<string, FeatureVector>();
  for (const [crop, sum] of sums) {
    const count = counts.get(crop)!;
    const avg: Partial<FeatureVector> = {};
    for (const key of FEATURE_KEYS) avg[key] = sum[key] / count;
    centroids.set(crop, avg as FeatureVector);
  }
  return centroids;
}

function shuffledSplit(samples: Sample[], seed: number, trainRatio = 0.8) {
  const rand = mulberry32(seed);
  const shuffled = [...samples];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const splitAt = Math.floor(shuffled.length * trainRatio);
  return { train: shuffled.slice(0, splitAt), test: shuffled.slice(splitAt) };
}

export interface ModelScore {
  model: string;
  accuracy: number;
}

export interface FeatureImportance {
  feature: string;
  importance: number;
}

export interface CorrelationCell {
  featureX: string;
  featureY: string;
  correlation: number;
}

export interface HistogramBucket {
  bucket: string;
  count: number;
}

export interface CropCount {
  crop: string;
  count: number;
}

interface TrainedModel {
  dataset: Sample[];
  train: Sample[];
  test: Sample[];
  stats: NormStats;
  centroids: Map<string, FeatureVector>;
  modelComparison: ModelScore[];
  bestModel: string;
  modelAccuracy: number;
  featureImportance: FeatureImportance[];
  correlationHeatmap: CorrelationCell[];
  temperatureDistribution: HistogramBucket[];
  rainfallDistribution: HistogramBucket[];
  npkAverages: { nitrogen: number; phosphorus: number; potassium: number };
  cropDistribution: CropCount[];
}

function evaluate(predictFn: (features: FeatureVector) => string, test: Sample[]): number {
  let correct = 0;
  for (const s of test) {
    if (predictFn(s.features) === s.crop) correct++;
  }
  return test.length === 0 ? 0 : correct / test.length;
}

function histogram(values: number[], bins = 8): HistogramBucket[] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const width = (max - min) / bins || 1;
  const buckets = Array.from({ length: bins }, () => 0);
  for (const v of values) {
    const idx = Math.min(bins - 1, Math.floor((v - min) / width));
    buckets[idx]++;
  }
  return buckets.map((count, i) => ({
    bucket: `${(min + i * width).toFixed(0)}-${(min + (i + 1) * width).toFixed(0)}`,
    count,
  }));
}

function pearson(a: number[], b: number[]): number {
  const n = a.length;
  const meanA = a.reduce((s, v) => s + v, 0) / n;
  const meanB = b.reduce((s, v) => s + v, 0) / n;
  let num = 0;
  let denomA = 0;
  let denomB = 0;
  for (let i = 0; i < n; i++) {
    const da = a[i] - meanA;
    const db = b[i] - meanB;
    num += da * db;
    denomA += da * da;
    denomB += db * db;
  }
  const denom = Math.sqrt(denomA * denomB);
  return denom === 0 ? 0 : num / denom;
}

function anovaFRatio(samples: Sample[], key: FeatureKey): number {
  const groups = new Map<string, number[]>();
  for (const s of samples) {
    const arr = groups.get(s.crop) ?? [];
    arr.push(s.features[key]);
    groups.set(s.crop, arr);
  }
  const allValues = samples.map((s) => s.features[key]);
  const grandMean = allValues.reduce((sum, v) => sum + v, 0) / allValues.length;

  let ssBetween = 0;
  let ssWithin = 0;
  for (const values of groups.values()) {
    const groupMean = values.reduce((sum, v) => sum + v, 0) / values.length;
    ssBetween += values.length * (groupMean - grandMean) ** 2;
    for (const v of values) ssWithin += (v - groupMean) ** 2;
  }
  const dfBetween = groups.size - 1;
  const dfWithin = samples.length - groups.size;
  const msBetween = ssBetween / dfBetween;
  const msWithin = ssWithin / (dfWithin || 1);
  return msWithin === 0 ? msBetween : msBetween / msWithin;
}

let cached: TrainedModel | null = null;

export function trainModel(): TrainedModel {
  if (cached) return cached;

  const dataset = generateDataset();
  const stats = computeNormStats(dataset);
  const { train, test } = shuffledSplit(dataset, SEED + 1);
  const centroids = computeCentroids(train, stats);

  const knn5Accuracy = evaluate((f) => knnPredict(train, stats, f, 5, false).crop, test);
  const knn7WeightedAccuracy = evaluate((f) => knnPredict(train, stats, f, 7, true).crop, test);
  const centroidAccuracy = evaluate((f) => centroidPredict(centroids, stats, f).crop, test);

  const modelComparison: ModelScore[] = [
    { model: "K-Nearest Neighbors (k=5)", accuracy: knn5Accuracy },
    { model: "Distance-Weighted k-NN (k=7)", accuracy: knn7WeightedAccuracy },
    { model: "Nearest Centroid", accuracy: centroidAccuracy },
  ];
  modelComparison.sort((a, b) => b.accuracy - a.accuracy);
  const bestModel = modelComparison[0].model;
  const modelAccuracy = modelComparison[0].accuracy;

  const featureImportanceRaw = FEATURE_KEYS.map((key) => ({
    feature: key,
    importance: anovaFRatio(dataset, key),
  }));
  const totalImportance = featureImportanceRaw.reduce((sum, f) => sum + f.importance, 0);
  const featureImportance: FeatureImportance[] = featureImportanceRaw
    .map((f) => ({ feature: f.feature, importance: totalImportance === 0 ? 0 : f.importance / totalImportance }))
    .sort((a, b) => b.importance - a.importance);

  const correlationHeatmap: CorrelationCell[] = [];
  for (const x of FEATURE_KEYS) {
    for (const y of FEATURE_KEYS) {
      const valuesX = dataset.map((s) => s.features[x]);
      const valuesY = dataset.map((s) => s.features[y]);
      correlationHeatmap.push({ featureX: x, featureY: y, correlation: pearson(valuesX, valuesY) });
    }
  }

  const temperatureDistribution = histogram(dataset.map((s) => s.features.temperature));
  const rainfallDistribution = histogram(dataset.map((s) => s.features.rainfall));

  const npkAverages = {
    nitrogen: dataset.reduce((sum, s) => sum + s.features.nitrogen, 0) / dataset.length,
    phosphorus: dataset.reduce((sum, s) => sum + s.features.phosphorus, 0) / dataset.length,
    potassium: dataset.reduce((sum, s) => sum + s.features.potassium, 0) / dataset.length,
  };

  const cropCounts = new Map<string, number>();
  for (const s of dataset) cropCounts.set(s.crop, (cropCounts.get(s.crop) ?? 0) + 1);
  const cropDistribution: CropCount[] = Array.from(cropCounts.entries()).map(([crop, count]) => ({ crop, count }));

  cached = {
    dataset,
    train,
    test,
    stats,
    centroids,
    modelComparison,
    bestModel,
    modelAccuracy,
    featureImportance,
    correlationHeatmap,
    temperatureDistribution,
    rainfallDistribution,
    npkAverages,
    cropDistribution,
  };
  return cached;
}

export function predictCrop(features: FeatureVector): { crop: string; confidence: number } {
  const model = trainModel();
  // Use the best-performing model variant for production predictions.
  if (model.bestModel.startsWith("K-Nearest")) {
    return knnPredict(model.dataset, model.stats, features, 5, false);
  }
  if (model.bestModel.startsWith("Distance-Weighted")) {
    return knnPredict(model.dataset, model.stats, features, 7, true);
  }
  return centroidPredict(model.centroids, model.stats, features);
}

export interface SuitabilityBreakdown {
  suitabilityScore: number;
  soilCompatibility: number;
  climateCompatibility: number;
  suggestions: string[];
}

const SOIL_KEYS: FeatureKey[] = ["nitrogen", "phosphorus", "potassium", "ph"];
const CLIMATE_KEYS: FeatureKey[] = ["temperature", "humidity", "rainfall"];

const FEATURE_LABELS: Record<FeatureKey, string> = {
  nitrogen: "nitrogen",
  phosphorus: "phosphorus",
  potassium: "potassium",
  temperature: "temperature",
  humidity: "humidity",
  ph: "soil pH",
  rainfall: "rainfall",
};

function featureCompatibility(value: number, profile: CropProfile, key: FeatureKey): number {
  const ideal = profile[key];
  const sd = profile.stdDev[key];
  const z = Math.abs(value - ideal) / (sd || 1);
  // Convert a z-score into a 0-100 compatibility score with a gentle falloff.
  return Math.max(0, 100 * Math.exp(-0.5 * (z / 2.2) ** 2));
}

export function analyzeSuitability(profile: CropProfile, features: FeatureVector): SuitabilityBreakdown {
  const soilScores = SOIL_KEYS.map((key) => featureCompatibility(features[key], profile, key));
  const climateScores = CLIMATE_KEYS.map((key) => featureCompatibility(features[key], profile, key));
  const soilCompatibility = soilScores.reduce((s, v) => s + v, 0) / soilScores.length;
  const climateCompatibility = climateScores.reduce((s, v) => s + v, 0) / climateScores.length;
  const suitabilityScore = soilCompatibility * 0.5 + climateCompatibility * 0.5;

  const suggestions: string[] = [];
  for (const key of [...SOIL_KEYS, ...CLIMATE_KEYS]) {
    const score = featureCompatibility(features[key], profile, key);
    if (score < 65) {
      const value = features[key];
      const ideal = profile[key];
      const direction = value < ideal ? "increase" : "reduce";
      suggestions.push(
        `Consider adjusting ${FEATURE_LABELS[key]}: current value is ${direction === "increase" ? "below" : "above"} the ideal range for ${profile.name} (aim closer to ${ideal.toFixed(1)}).`,
      );
    }
  }
  if (suggestions.length === 0) {
    suggestions.push(`Conditions closely match the ideal profile for ${profile.name} -- no major adjustments needed.`);
  }

  return { suitabilityScore, soilCompatibility, climateCompatibility, suggestions };
}

export function expectedProductivityLabel(score: number): string {
  if (score >= 80) return "High";
  if (score >= 55) return "Moderate";
  return "Low";
}
