import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, predictionsTable } from "@workspace/db";
import { GetCurrentUserResponse } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/users/me", requireAuth, async (req, res): Promise<void> => {
  const user = req.appUser!;
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(predictionsTable)
    .where(eq(predictionsTable.userId, user.id));

  res.json(
    GetCurrentUserResponse.parse({
      id: user.id,
      clerkUserId: user.clerkUserId,
      email: user.email,
      name: user.name,
      role: user.role,
      predictionCount: count,
      createdAt: user.createdAt,
    }),
  );
});

export default router;
