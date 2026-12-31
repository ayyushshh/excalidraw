import { Router } from 'express';
import { protect } from '../middleware.js';
const router: Router = Router();
import { userSignin, userSignup, userLogout } from '../controllers/user.controller.js';

router.route('/signin').post(userSignin);
router.route('/signup').post(userSignup);
router.route('/logout').post(userLogout);

// Let the frontend verify the existing cookie without exposing account credentials.
router.get('/session', protect, (req, res) => {
    const user = req.user;
    if (!user) return res.status(401).json({ success: false });
    return res.json({ success: true, data: { name: user.name, id: user.id } });
});

export default router;
