import express from 'express';
import { StorageAdapter } from '../services/storageAdapter.js';
import { verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get testimonials
// @route   GET /api/testimonials
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { active } = req.query;
    const filter = {};
    if (active !== undefined) filter.active = active === 'true';

    const testimonials = await StorageAdapter.getTestimonials(filter);
    res.json({
      success: true,
      count: testimonials.length,
      data: testimonials,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Create testimonial
// @route   POST /api/testimonials
// @access  Private (Admin)
router.post('/', verifyAdmin, async (req, res, next) => {
  try {
    const { name, designation, companyOrEvent, message, rating, image } = req.body;

    if (!name || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide client name and testimonial message',
      });
    }

    const testimonial = await StorageAdapter.createTestimonial({
      name,
      designation: designation || 'Happy Client',
      companyOrEvent: companyOrEvent || 'Celebration',
      message,
      rating: Number(rating) || 5,
      image: image || '',
      active: true,
    });

    res.status(201).json({
      success: true,
      message: 'Testimonial added successfully',
      data: testimonial,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update testimonial
// @route   PUT /api/testimonials/:id
// @access  Private (Admin)
router.put('/:id', verifyAdmin, async (req, res, next) => {
  try {
    const updated = await StorageAdapter.updateTestimonial(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }
    res.json({
      success: true,
      message: 'Testimonial updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete testimonial
// @route   DELETE /api/testimonials/:id
// @access  Private (Admin)
router.delete('/:id', verifyAdmin, async (req, res, next) => {
  try {
    const deleted = await StorageAdapter.deleteTestimonial(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }
    res.json({
      success: true,
      message: 'Testimonial deleted successfully',
      data: deleted,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
