import { Router, type IRouter } from "express";
import { desc, eq, sql } from "drizzle-orm";
import { db, predictionsTable, usersTable } from "@workspace/db";
import { GetDashboardSummaryResponse } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { trainModel } from "../lib/cropEngine";

const router: IRouter = Router();

router.get("/dashboard/summary", requireAuth, async (req, res): Promise<void> => {
  const model = trainModel();

  const [{ count: totalUsers }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(usersTable);
  const [{ count: totalPredictions }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(predictionsTable);

  const recentPredictions = await db
    .select()
    .from(predictionsTable)
    .where(eq(predictionsTable.userId, req.appUser!.id))
    .orderBy(desc(predictionsTable.createdAt))
    .limit(5);

  const cropCounts = await db
    .select({
      crop: predictionsTable.recommendedCrop,
      count: sql<number>`count(*)::int`,
    })
    .from(predictionsTable)
    .groupBy(predictionsTable.recommendedCrop)
    .orderBy(desc(sql`count(*)`))
    .limit(8);

  const npk = model.npkAverages;
  const avgPh = model.dataset.reduce((sum, s) => sum + s.features.ph, 0) / model.dataset.length;
  const soilScore = Math.min(
    100,
    Math.max(
      0,
      100 -
        (Math.abs(npk.nitrogen - 90) / 2 +
          Math.abs(npk.phosphorus - 55) / 2 +
          Math.abs(npk.potassium - 45) / 2 +
          Math.abs(avgPh - 6.5) * 8),
    ),
  );

  const activities: string[] = recentPredictions.map(
    (p) => `Recommended ${p.recommendedCrop} at ${(p.confidence * 100).toFixed(0)}% confidence`,
  );
  if (activities.length === 0) {
    activities.push("No activity yet -- run your first prediction to get started.");
  }

  res.json(
    GetDashboardSummaryResponse.parse({
      totalUsers,
      totalPredictions,
      modelAccuracy: model.modelAccuracy,
      recentPredictions,
      cropDistribution: cropCounts,
      weather: {
        location: "Regional Field Station",
        temperature: model.dataset.reduce((sum, s) => sum + s.features.temperature, 0) / model.dataset.length,
        humidity: model.dataset.reduce((sum, s) => sum + s.features.humidity, 0) / model.dataset.length,
        rainfall: model.dataset.reduce((sum, s) => sum + s.features.rainfall, 0) / model.dataset.length,
        condition: "Partly cloudy",
      },
      soilHealth: {
        status: soilScore >= 75 ? "Good" : soilScore >= 50 ? "Fair" : "Needs attention",
        score: soilScore,
        nitrogen: npk.nitrogen,
        phosphorus: npk.phosphorus,
        potassium: npk.potassium,
        ph: avgPh,
      },
      latestActivities: activities,
    }),
  );
});

export default router;
