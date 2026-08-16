import express from 'express';
import { StorageAdapter } from '../services/storageAdapter.js';
import { verifyAdmin } from '../middleware/auth.js';
import { sendEnquiryNotification } from '../services/emailService.js';

const router = express.Router();

// Email regex validator
const isValidEmail = (email) => {
  return /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email);
};

// @desc    Submit new enquiry
// @route   POST /api/enquiries
// @access  Public
router.post('/', async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      eventType,
      eventDate,
      guestCount,
      package: selectedPackage,
      location,
      budget,
      message,
    } = req.body;

    // Strict input validation
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide your full name' });
    }
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    }
    if (!phone || typeof phone !== 'string' || phone.trim().length < 6) {
      return res.status(400).json({ success: false, message: 'Please provide a valid phone number' });
    }
    if (!eventType || typeof eventType !== 'string') {
      return res.status(400).json({ success: false, message: 'Please select an event type' });
    }
    if (!eventDate) {
      return res.status(400).json({ success: false, message: 'Please select an event date' });
    }
    if (!guestCount || Number(guestCount) < 1) {
      return res.status(400).json({ success: false, message: 'Guest count must be at least 1' });
    }
    if (!location || typeof location !== 'string') {
      return res.status(400).json({ success: false, message: 'Please specify the event location or city' });
    }

    const enquiry = await StorageAdapter.createEnquiry({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      eventType: eventType.trim(),
      eventDate,
      guestCount: Number(guestCount),
      package: selectedPackage || 'Custom Planning',
      location: location.trim(),
      budget: budget || 'Flexible',
      message: message ? message.trim() : '',
    });

    // Fire email notification asynchronously in background
    sendEnquiryNotification(enquiry).catch((err) => {
      console.warn('Email notification error:', err.message);
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your enquiry has been received. Our event director will contact you within 24 hours.',
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get all enquiries (with filters, search, pagination)
// @route   GET /api/enquiries
// @access  Private (Admin)
router.get('/', verifyAdmin, async (req, res, next) => {
  try {
    const { status, eventType, search } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (eventType) filter.eventType = eventType;

    const enquiries = await StorageAdapter.getEnquiries(filter, search);
    res.json({
      success: true,
      count: enquiries.length,
      data: enquiries,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get single enquiry
// @route   GET /api/enquiries/:id
// @access  Private (Admin)
router.get('/:id', verifyAdmin, async (req, res, next) => {
  try {
    const enquiry = await StorageAdapter.getEnquiryById(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }
    res.json({ success: true, data: enquiry });
  } catch (error) {
    next(error);
  }
});

const normalizeStatus = (status) => {
  if (!status) return undefined;
  const s = String(status).trim().toLowerCase().replace(/-/g, ' ');
  if (s === 'new') return 'New';
  if (s === 'contacted') return 'Contacted';
  if (s === 'in progress' || s === 'inprogress') return 'In Progress';
  if (s === 'confirmed') return 'Confirmed';
  if (s === 'completed') return 'Completed';
  if (s === 'cancelled' || s === 'canceled') return 'Cancelled';
  return 'New';
};

// @desc    Update enquiry status or notes
// @route   PUT /api/enquiries/:id
// @access  Private (Admin)
router.put('/:id', verifyAdmin, async (req, res, next) => {
  try {
    const { status, adminNotes, notes } = req.body;
    const finalNotes = adminNotes !== undefined ? adminNotes : notes;
    const normalizedStatus = status ? normalizeStatus(status) : undefined;

    const updatePayload = {};
    if (normalizedStatus) updatePayload.status = normalizedStatus;
    if (finalNotes !== undefined) updatePayload.adminNotes = finalNotes;

    const updated = await StorageAdapter.updateEnquiry(req.params.id, updatePayload);

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }

    res.json({
      success: true,
      message: 'Enquiry updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete enquiry
// @route   DELETE /api/enquiries/:id
// @access  Private (Admin)
router.delete('/:id', verifyAdmin, async (req, res, next) => {
  try {
    const deleted = await StorageAdapter.deleteEnquiry(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }
    res.json({
      success: true,
      message: 'Enquiry removed successfully',
      data: deleted,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
