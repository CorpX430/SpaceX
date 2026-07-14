import { Router, type IRouter } from "express";
import healthRouter from "./health";
import accessRequestsRouter from "./access-requests";
import marketDataRouter from "./market-data";

const router: IRouter = Router();

router.use(healthRouter);
router.use(accessRequestsRouter);
router.use(marketDataRouter);

export default router;
