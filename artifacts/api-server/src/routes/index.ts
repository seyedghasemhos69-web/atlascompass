import { Router, type IRouter } from "express";
import healthRouter from "./health";
import hospitalsRouter from "./hospitals";
import guidesRouter from "./guides";
import departmentsRouter from "./departments";
import facilitiesRouter from "./facilities";
import medicalKnowledgeRouter from "./medical-knowledge";
import doctorsRouter from "./doctors";
import opdSchedulesRouter from "./opd-schedules";
import registrationGuidanceRouter from "./registration-guidance";
import editorialRouter from "./editorial";
import hospitalSourcesRouter from "./hospital-sources";

const router: IRouter = Router();

router.use(healthRouter);
router.use(hospitalsRouter);
router.use(hospitalSourcesRouter);
router.use(guidesRouter);
router.use(departmentsRouter);
router.use(facilitiesRouter);
router.use(medicalKnowledgeRouter);
router.use(doctorsRouter);
router.use(opdSchedulesRouter);
router.use(registrationGuidanceRouter);
router.use(editorialRouter);

export default router;
