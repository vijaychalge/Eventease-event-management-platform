import express from 'express';
import { StorageAdapter } from '../services/storageAdapter.js';
import { verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get all services
// @route   GET /api/services
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { category, active } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (active !== undefined) filter.active = active === 'true';

    const services = await StorageAdapter.getServices(filter);
    res.json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get single service
// @route   GET /api/services/:id
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const service = await StorageAdapter.getServiceById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.json({ success: true, data: service });
  } catch (error) {
    next(error);
  }
});

// @desc    Create new service
// @route   POST /api/services
// @access  Private (Admin)
router.post('/', verifyAdmin, async (req, res, next) => {
  try {
    const { title, category, description, features, image, startingPrice, order, icon } = req.body;

    if (!title || !category || !description || !image) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, category, description, and image URL',
      });
    }

    const service = await StorageAdapter.createService({
      title,
      category,
      description,
      features: Array.isArray(features) ? features : (features ? features.split('\n').map(f => f.trim()).filter(Boolean) : []),
      image,
      startingPrice: Number(startingPrice) || 0,
      order: Number(order) || 0,
      icon: icon || 'Sparkles',
      active: true,
    });

    res.status(201).json({
      success: true,
      message: 'Service created successfully',
      data: service,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update service
// @route   PUT /api/services/:id
// @access  Private (Admin)
router.put('/:id', verifyAdmin, async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (typeof data.features === 'string') {
      data.features = data.features.split('\n').map(f => f.trim()).filter(Boolean);
    }
    const updated = await StorageAdapter.updateService(req.params.id, data);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.json({
      success: true,
      message: 'Service updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete service
// @route   DELETE /api/services/:id
// @access  Private (Admin)
router.delete('/:id', verifyAdmin, async (req, res, next) => {
  try {
    const deleted = await StorageAdapter.deleteService(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.json({
      success: true,
      message: 'Service deleted successfully',
      data: deleted,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
