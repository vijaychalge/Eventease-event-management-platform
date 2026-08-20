import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { StorageAdapter } from '../services/storageAdapter.js';
import { verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

// Generate JWT
const generateToken = (id) => {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign({ id }, secret, { expiresIn });
};

// @desc    Admin login
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password',
      });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPassword = String(password);

    // Find administrator from MongoDB
    const admin = await StorageAdapter.findAdminByEmail(cleanEmail);

    // Do not reveal whether an email exists
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Password must exist in the database
    if (!admin.password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Verify password using bcrypt
    const isMatch = await bcrypt
      .compare(cleanPassword, admin.password)
      .catch(() => false);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Make sure the account has an admin-level role
    const allowedRoles = ['admin', 'superadmin'];

    if (!allowedRoles.includes(admin.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    const adminId = admin._id
      ? admin._id.toString()
      : String(admin.id);

    if (!adminId) {
      return res.status(500).json({
        success: false,
        message: 'Administrator account is missing an ID',
      });
    }

    const token = generateToken(adminId);

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      admin: {
        id: adminId,
        _id: adminId,
        name: admin.name || 'Administrator',
        email: admin.email || cleanEmail,
        role: admin.role,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get logged in admin info
// @route   GET /api/auth/me
// @access  Private (Admin)
router.get('/me', verifyAdmin, async (req, res) => {
  res.json({
    success: true,
    admin: req.admin,
  });
});

export default router;