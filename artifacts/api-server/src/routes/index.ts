import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import searchRouter from "./search.js";
import recommendRouter from "./recommend.js";
import behaviorRouter from "./behavior.js";
import historyRouter from "./history.js";
import playlistsRouter from "./playlists.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(searchRouter);
router.use(recommendRouter);
router.use(behaviorRouter);
router.use(historyRouter);
router.use(playlistsRouter);

export default router;
