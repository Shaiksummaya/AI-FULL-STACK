import { Router, type IRouter } from "express";
import { AnalyzeSuitabilityBody, AnalyzeSuitabilityResponse } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { findCropProfile } from "../lib/cropData";
import { analyzeSuitability, expectedProductivityLabel } from "../lib/cropEngine";

const router: IRouter = Router();

router.post("/suitability", requireAuth, async (req, res): Promise<void> => {
  const parsed = AnalyzeSuitabilityBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { crop, ...features } = parsed.data;
  const profile = findCropProfile(crop);
  if (!profile) {
    res.status(404).json({ error: "Crop not found" });
    return;
  }

  const breakdown = analyzeSuitability(profile, features);

  res.json(
    AnalyzeSuitabilityResponse.parse({
      crop: profile.name,
      suitabilityScore: breakdown.suitabilityScore,
      soilCompatibility: breakdown.soilCompatibility,
      climateCompatibility: breakdown.climateCompatibility,
      expectedProductivity: expectedProductivityLabel(breakdown.suitabilityScore),
      suggestions: breakdown.suggestions,
    }),
  );
});

export default router;
