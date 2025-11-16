import { Router } from 'express';
import { getCaptainProfile, loginCaptain, logoutCaptain, registerCaptain } from '../controllers/captain.controller.js';
import { verifyCaptainJWT } from '../middlewares/auth.middleware.js';

const router = Router(); 

router.route('/register').post(registerCaptain);
router.route('/login').post(loginCaptain);
router.route('/profile').get(verifyCaptainJWT, getCaptainProfile);
router.route('/logout').get(verifyCaptainJWT, logoutCaptain);

export default router;