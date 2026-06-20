import express from 'express';
import protect from '../middleware/authGuard.js';
import verifyProfileOwnership from '../middleware/profileOwnership.js';
import {
  getProfiles,
  createProfile,
  getProfileById,
  updateProfile,
  deleteProfile,
} from '../controllers/profileController.js';

const router = express.Router();

// FlixFusion: every profile route requires a logged-in ACCOUNT first —
// this is the account-level JWT check, separate from (and layered
// underneath) the profile-level ownership check below.
router.use(protect);

router.get('/', getProfiles);
router.post('/', createProfile);

// FlixFusion: any route with a :profileId param runs verifyProfileOwnership
// first — no route handler below this point is ever trusted to remember
// that check on its own.
router.get('/:profileId', verifyProfileOwnership, getProfileById);
router.put('/:profileId', verifyProfileOwnership, updateProfile);
router.delete('/:profileId', verifyProfileOwnership, deleteProfile);

export default router;
