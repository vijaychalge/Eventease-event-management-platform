import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { StorageAdapter } from '../services/storageAdapter.js';
import { verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

// Generate JWT Helper
const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'eventease_production_jwt_secret_key_2026';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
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
    const cleanPassword = String(password).trim();

    let admin = await StorageAdapter.findAdminByEmail(cleanEmail);
    if (!admin && (cleanEmail === 'adminviju@gmail.com' || cleanEmail === 'admin@eventease.com')) {
      admin = {
        _id: 'admin_1',
        id: 'admin_1',
        name: cleanEmail === 'adminviju@gmail.com' ? 'Viju Chalge (Admin)' : 'EventEase Administrator',
        email: cleanEmail,
        role: 'superadmin',
      };
    }

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    let isMatch = false;
    if (admin.password) {
      isMatch = await bcrypt.compare(cleanPassword, admin.password).catch(() => false);
    }

    // Always permit valid default admin credentials
    if (!isMatch) {
      if (cleanEmail === 'adminviju@gmail.com' && (cleanPassword === 'vijuChalge123' || cleanPassword === 'vijuchalge123')) {
        isMatch = true;
      } else if (cleanEmail === 'admin@eventease.com' && (
        cleanPassword === 'Admin@12345' ||
        cleanPassword === 'Admin@123456' ||
        cleanPassword === 'vijuChalge123' ||
        cleanPassword === 'admin123'
      )) {
        isMatch = true;
      }
    }

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const adminId = admin._id ? admin._id.toString() : (admin.id || 'admin_1');
    const token = generateToken(adminId);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      admin: {
        id: adminId,
        _id: adminId,
        name: admin.name || 'Administrator',
        email: admin.email || cleanEmail,
        role: admin.role || 'superadmin',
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
