import express from 'express';
import protect from '../middleware/authGuard.js';
import verifyProfileOwnership from '../middleware/profileOwnership.js';
import { recordProgress, getContinueWatching } from '../controllers/historyController.js';

const router = express.Router({ mergeParams: true });

router.use(protect, verifyProfileOwnership);

router.post('/', recordProgress);
router.get('/continue-watching', getContinueWatching);

export default router;
