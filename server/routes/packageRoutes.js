import express from 'express';
import { StorageAdapter } from '../services/storageAdapter.js';
import { verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get all packages
// @route   GET /api/packages
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { featured, active } = req.query;
    const filter = {};
    if (featured !== undefined) filter.featured = featured === 'true';
    if (active !== undefined) filter.active = active === 'true';

    const packages = await StorageAdapter.getPackages(filter);
    res.json({
      success: true,
      count: packages.length,
      data: packages,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get single package
// @route   GET /api/packages/:id
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const pkg = await StorageAdapter.getPackageById(req.params.id);
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }
    res.json({ success: true, data: pkg });
  } catch (error) {
    next(error);
  }
});

// @desc    Create package
// @route   POST /api/packages
// @access  Private (Admin)
router.post('/', verifyAdmin, async (req, res, next) => {
  try {
    const { name, tier, tagline, description, price, currency, duration, eventType, features, image, featured, popular, guestRange } = req.body;

    if (!name || !description || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, description, and price',
      });
    }

    const pkg = await StorageAdapter.createPackage({
      name,
      tier: tier || 'Premium',
      tagline: tagline || '',
      description,
      price: Number(price),
      currency: currency || '$',
      duration: duration || 'Full Day Event',
      eventType: eventType || 'All Event Types',
      features: Array.isArray(features) ? features : (features ? features.split('\n').map(f => f.trim()).filter(Boolean) : []),
      image: image || '',
      featured: Boolean(featured),
      popular: Boolean(popular),
      guestRange: guestRange || 'Up to 150 guests',
      active: true,
    });

    res.status(201).json({
      success: true,
      message: 'Package created successfully',
      data: pkg,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update package
// @route   PUT /api/packages/:id
// @access  Private (Admin)
router.put('/:id', verifyAdmin, async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (typeof data.features === 'string') {
      data.features = data.features.split('\n').map(f => f.trim()).filter(Boolean);
    }
    if (data.price !== undefined) data.price = Number(data.price);

    const updated = await StorageAdapter.updatePackage(req.params.id, data);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }
    res.json({
      success: true,
      message: 'Package updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete package
// @route   DELETE /api/packages/:id
// @access  Private (Admin)
router.delete('/:id', verifyAdmin, async (req, res, next) => {
  try {
    const deleted = await StorageAdapter.deletePackage(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }
    res.json({
      success: true,
      message: 'Package deleted successfully',
      data: deleted,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
