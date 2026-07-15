import { Router, type IRouter } from "express";
import { desc, eq, sql } from "drizzle-orm";
import {
  db,
  usersTable,
  predictionsTable,
  contactMessagesTable,
} from "@workspace/db";
import {
  ListAdminUsersResponse,
  DeleteAdminUserParams,
  ListAdminPredictionsResponse,
  ListAdminMessagesResponse,
  GetAdminStatsResponse,
} from "@workspace/api-zod";
import { requireAuth, requireAdmin } from "../lib/auth";
import { trainModel } from "../lib/cropEngine";

const router: IRouter = Router();

router.use(requireAuth, requireAdmin);

router.get("/admin/users", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      id: usersTable.id,
      clerkUserId: usersTable.clerkUserId,
      email: usersTable.email,
      name: usersTable.name,
      role: usersTable.role,
      createdAt: usersTable.createdAt,
      predictionCount: sql<number>`count(${predictionsTable.id})::int`,
    })
    .from(usersTable)
    .leftJoin(predictionsTable, eq(predictionsTable.userId, usersTable.id))
    .groupBy(usersTable.id)
    .orderBy(desc(usersTable.createdAt));

  res.json(ListAdminUsersResponse.parse(rows));
});

router.delete("/admin/users/:id", async (req, res): Promise<void> => {
  const params = DeleteAdminUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(usersTable)
    .where(eq(usersTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/admin/predictions", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(predictionsTable)
    .orderBy(desc(predictionsTable.createdAt))
    .limit(200);
  res.json(ListAdminPredictionsResponse.parse(rows));
});

router.get("/admin/messages", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(contactMessagesTable)
    .orderBy(desc(contactMessagesTable.createdAt));
  res.json(ListAdminMessagesResponse.parse(rows));
});

router.get("/admin/stats", async (_req, res): Promise<void> => {
  const model = trainModel();
  const [{ count: totalUsers }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(usersTable);
  const [{ count: totalPredictions }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(predictionsTable);
  const [{ count: totalMessages }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(contactMessagesTable);

  const predictionsPerCrop = await db
    .select({
      crop: predictionsTable.recommendedCrop,
      count: sql<number>`count(*)::int`,
    })
    .from(predictionsTable)
    .groupBy(predictionsTable.recommendedCrop)
    .orderBy(desc(sql`count(*)`));

  res.json(
    GetAdminStatsResponse.parse({
      totalUsers,
      totalPredictions,
      totalMessages,
      modelAccuracy: model.modelAccuracy,
      predictionsPerCrop,
    }),
  );
});

export default router;
