import express from 'express';
import { StorageAdapter } from '../services/storageAdapter.js';

const router = express.Router();

// @desc    Seed or reset database with demo data
// @route   POST /api/seed
// @access  Public (protected in strict environments by key or dev mode)
router.post('/', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    await StorageAdapter.seedAll({ name, email, password });

    res.json({
      success: true,
      message: 'Database seeded successfully with default services, packages, gallery items, testimonials, and admin account.',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
