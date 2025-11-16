import {Router} from 'express';
import { verifyUserJWT } from '../middlewares/auth.middleware.js';
import { getAutoCompleteSuggestions, getCoordinates, getDistanceTime } from '../controllers/map.controller.js';

const router = Router();

router.route("/get-coordinates").get(verifyUserJWT, getCoordinates);
router.route("/get-distance-time").get(verifyUserJWT, getDistanceTime);
router.route("/get-suggestions").get(verifyUserJWT, getAutoCompleteSuggestions);

export default router;