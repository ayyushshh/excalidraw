import { Router } from 'express';
const router: Router = Router();
import { userSignin, userSignup, userLogout } from '../controllers/user.controller.js';

router.route('/signin').post(userSignin);
router.route('/signup').post(userSignup);
router.route('/logout').post(userLogout);

export default router;