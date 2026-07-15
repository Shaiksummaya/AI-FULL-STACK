import { Router, type IRouter } from "express";
import { ListCropsResponse, GetCropResponse } from "@workspace/api-zod";
import { CROP_PROFILES, findCropProfile, type CropProfile } from "../lib/cropData";

function toApiCrop(profile: CropProfile) {
  return {
    name: profile.name,
    idealNitrogen: profile.nitrogen,
    idealPhosphorus: profile.phosphorus,
    idealPotassium: profile.potassium,
    idealTemperature: profile.temperature,
    idealHumidity: profile.humidity,
    idealPh: profile.ph,
    idealRainfall: profile.rainfall,
    season: profile.season,
    waterRequirement: profile.waterRequirement,
    fertilizerSuggestion: profile.fertilizerSuggestion,
    cultivationTips: profile.cultivationTips,
    expectedYield: profile.expectedYield,
    farmingPractices: profile.farmingPractices,
  };
}

const router: IRouter = Router();

router.get("/crops", async (_req, res): Promise<void> => {
  res.json(ListCropsResponse.parse(CROP_PROFILES.map(toApiCrop)));
});

router.get("/crops/:name", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.name) ? req.params.name[0] : req.params.name;
  const profile = findCropProfile(raw);
  if (!profile) {
    res.status(404).json({ error: "Crop not found" });
    return;
  }
  res.json(GetCropResponse.parse(toApiCrop(profile)));
});

export default router;
