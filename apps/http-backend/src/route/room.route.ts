import { Router } from 'express';
const router: Router = Router();
import  {roomCreation, getChats, checkRoomExist} from '../controllers/room.controller.js';
import { protect } from '../middleware.js';

router.route('/create').post(protect, roomCreation);
// router.route('/join').post(protect, roomJoin);
router.route('/chats/:roomId').get(protect, getChats);
router.route('/:slugName').get(protect, checkRoomExist);

export default router;