import { Router, type IRouter } from "express";
import { GetAnalyticsResponse } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { trainModel } from "../lib/cropEngine";

const router: IRouter = Router();

router.get("/analytics", requireAuth, async (_req, res): Promise<void> => {
  const model = trainModel();
  res.json(
    GetAnalyticsResponse.parse({
      bestModel: model.bestModel,
      modelAccuracy: model.modelAccuracy,
      modelComparison: model.modelComparison,
      featureImportance: model.featureImportance,
      cropDistribution: model.cropDistribution,
      temperatureDistribution: model.temperatureDistribution,
      rainfallDistribution: model.rainfallDistribution,
      npkAverages: model.npkAverages,
      correlationHeatmap: model.correlationHeatmap,
    }),
  );
});

export default router;
