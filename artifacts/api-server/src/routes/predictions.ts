import { Router, type IRouter } from "express";
import { and, desc, eq, ilike } from "drizzle-orm";
import { db, predictionsTable } from "@workspace/db";
import {
  ListPredictionsQueryParams,
  ListPredictionsResponse,
  CreatePredictionBody,
  CreatePredictionResponse,
  DeletePredictionParams,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { predictCrop, expectedProductivityLabel } from "../lib/cropEngine";
import { findCropProfile, CROP_PROFILES } from "../lib/cropData";

const router: IRouter = Router();

router.get("/predictions", requireAuth, async (req, res): Promise<void> => {
  const query = ListPredictionsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [eq(predictionsTable.userId, req.appUser!.id)];
  if (query.data.crop) {
    conditions.push(eq(predictionsTable.recommendedCrop, query.data.crop));
  }
  if (query.data.search) {
    conditions.push(ilike(predictionsTable.recommendedCrop, `%${query.data.search}%`));
  }

  const rows = await db
    .select()
    .from(predictionsTable)
    .where(and(...conditions))
    .orderBy(desc(predictionsTable.createdAt));

  res.json(ListPredictionsResponse.parse(rows));
});

router.post("/predictions", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreatePredictionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const input = parsed.data;
  const { crop, confidence } = predictCrop(input);
  const profile = findCropProfile(crop) ?? CROP_PROFILES[0];

  const [prediction] = await db
    .insert(predictionsTable)
    .values({
      userId: req.appUser!.id,
      nitrogen: input.nitrogen,
      phosphorus: input.phosphorus,
      potassium: input.potassium,
      temperature: input.temperature,
      humidity: input.humidity,
      ph: input.ph,
      rainfall: input.rainfall,
      recommendedCrop: profile.name,
      confidence,
      suitableSeason: profile.season,
      waterRequirement: profile.waterRequirement,
      fertilizerSuggestion: profile.fertilizerSuggestion,
      cultivationTips: profile.cultivationTips,
      expectedYield: profile.expectedYield,
      farmingPractices: profile.farmingPractices,
    })
    .returning();

  res.status(201).json(CreatePredictionResponse.parse(prediction));
});

router.delete("/predictions/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeletePredictionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(predictionsTable)
    .where(
      and(
        eq(predictionsTable.id, params.data.id),
        eq(predictionsTable.userId, req.appUser!.id),
      ),
    )
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Prediction not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
