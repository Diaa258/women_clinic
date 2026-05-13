import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import branchesRouter from "./branches";
import doctorsRouter from "./doctors";
import patientsRouter from "./patients";
import appointmentsRouter from "./appointments";
import queueRouter from "./queue";
import encountersRouter from "./encounters";
import prescriptionsRouter from "./prescriptions";
import pregnancyRouter from "./pregnancy";
import billingRouter from "./billing";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(branchesRouter);
router.use(doctorsRouter);
router.use(patientsRouter);
router.use(appointmentsRouter);
router.use(queueRouter);
router.use(encountersRouter);
router.use(prescriptionsRouter);
router.use(pregnancyRouter);
router.use(billingRouter);
router.use(dashboardRouter);

export default router;
