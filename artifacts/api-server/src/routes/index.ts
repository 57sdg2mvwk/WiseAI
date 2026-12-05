import { Router, type IRouter } from "express";
import healthRouter from "./health";
import livechatRouter from "./livechat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(livechatRouter);

export default router;
