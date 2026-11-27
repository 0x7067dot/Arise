import { Router } from 'express';
import { getPlayer, updatePlayer } from '../controllers/player.controller.js';

const router = Router();
router.get('/', getPlayer);
router.patch('/', updatePlayer);

export default router;
