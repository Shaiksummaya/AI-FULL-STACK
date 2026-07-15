import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import cropsRouter from "./crops";
import predictionsRouter from "./predictions";
import suitabilityRouter from "./suitability";
import analyticsRouter from "./analytics";
import dashboardRouter from "./dashboard";
import contactRouter from "./contact";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(cropsRouter);
router.use(predictionsRouter);
router.use(suitabilityRouter);
router.use(analyticsRouter);
router.use(dashboardRouter);
router.use(contactRouter);
router.use(adminRouter);

export default router;
