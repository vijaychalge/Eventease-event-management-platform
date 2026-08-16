import express from 'express';
import { StorageAdapter } from '../services/storageAdapter.js';
import { verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get dashboard statistics & overview
// @route   GET /api/stats
// @access  Private (Admin)
router.get('/', verifyAdmin, async (req, res, next) => {
  try {
    const stats = await StorageAdapter.getStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
