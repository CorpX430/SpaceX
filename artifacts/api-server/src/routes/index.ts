import { Router, type IRouter } from "express";
import healthRouter from "./health";
import accessRequestsRouter from "./access-requests";
import marketDataRouter from "./market-data";
import supportRouter from "./support";
import cryptoAddressesRouter from "./crypto-addresses";

const router: IRouter = Router();

router.use(healthRouter);
router.use(accessRequestsRouter);
router.use(marketDataRouter);
router.use(supportRouter);
router.use(cryptoAddressesRouter);

export default router;
