import express from 'express';
import { StorageAdapter } from '../services/storageAdapter.js';
import { verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get all gallery items
// @route   GET /api/gallery
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { category, active, featured } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (active !== undefined) filter.active = active === 'true';
    if (featured !== undefined) filter.featured = featured === 'true';

    const gallery = await StorageAdapter.getGallery(filter);
    res.json({
      success: true,
      count: gallery.length,
      data: gallery,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get single gallery item
// @route   GET /api/gallery/:id
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const item = await StorageAdapter.getGalleryById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Gallery item not found' });
    }
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
});

// @desc    Create gallery item
// @route   POST /api/gallery
// @access  Private (Admin)
router.post('/', verifyAdmin, async (req, res, next) => {
  try {
    const { title, category, imageUrl, description, eventDate, location, featured } = req.body;

    if (!title || !category || !imageUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, category, and image URL',
      });
    }

    const item = await StorageAdapter.createGalleryItem({
      title,
      category,
      imageUrl,
      description: description || '',
      eventDate: eventDate || '',
      location: location || '',
      featured: Boolean(featured),
      active: true,
    });

    res.status(201).json({
      success: true,
      message: 'Gallery item added successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update gallery item
// @route   PUT /api/gallery/:id
// @access  Private (Admin)
router.put('/:id', verifyAdmin, async (req, res, next) => {
  try {
    const updated = await StorageAdapter.updateGalleryItem(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Gallery item not found' });
    }
    res.json({
      success: true,
      message: 'Gallery item updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete gallery item
// @route   DELETE /api/gallery/:id
// @access  Private (Admin)
router.delete('/:id', verifyAdmin, async (req, res, next) => {
  try {
    const deleted = await StorageAdapter.deleteGalleryItem(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Gallery item not found' });
    }
    res.json({
      success: true,
      message: 'Gallery item deleted successfully',
      data: deleted,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
