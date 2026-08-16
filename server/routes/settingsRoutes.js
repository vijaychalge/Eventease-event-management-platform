import express from 'express';
import { StorageAdapter } from '../services/storageAdapter.js';
import { verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get site settings
// @route   GET /api/settings
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const settings = await StorageAdapter.getSettings();
    res.json({
      success: true,
      data: settings,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update site settings
// @route   PUT /api/settings
// @access  Private (Admin)
router.put('/', verifyAdmin, async (req, res, next) => {
  try {
    const updated = await StorageAdapter.updateSettings(req.body);
    res.json({
      success: true,
      message: 'Site settings updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
