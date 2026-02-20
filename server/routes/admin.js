const express = require('express');
const router = express.Router();
const adminService = require('../services/adminService');
const claimsService = require('../services/claimsService');
const jwt = require('jsonwebtoken');

// Admin Credentials
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'admin123';
const { checkAdmin, JWT_SECRET } = require('../middleware/auth');

// Login Route
router.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (username === ADMIN_USER && password === ADMIN_PASS) {
        // Issue JWT
        const token = jwt.sign({ role: 'admin', username: ADMIN_USER }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ success: true, token });
    } else {
        res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
});

// Middleware import handling

// Dashboard Stats
router.get('/stats', checkAdmin, async (req, res) => {
    try {
        const stats = await adminService.getDashboardStats();
        res.json(stats);
    } catch (error) {
        console.error('Error fetching admin stats:', error);
        res.status(500).json({ error: 'Failed to fetch statistics' });
    }
});

// Points Stats
router.get('/points/stats', checkAdmin, async (req, res) => {
    try {
        console.log("📊 Points stats endpoint hit");
        const stats = await adminService.getPointsStats();
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('❌ Points stats fatal error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch points statistics',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Users Management
router.get('/users', checkAdmin, async (req, res) => {
    try {
        const users = await adminService.getUsers();
        res.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

router.patch('/users/:id', checkAdmin, async (req, res) => {
    try {
        const user = await adminService.updateUser(req.params.id, req.body);
        res.json(user);
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({ error: 'Failed to update user' });
    }
});

router.post('/users/:id/reset-points', checkAdmin, async (req, res) => {
    try {
        const user = await adminService.resetUserPoints(req.params.id);
        res.json(user);
    } catch (error) {
        console.error('Error resetting points:', error);
        res.status(500).json({ error: 'Failed to reset points' });
    }
});

router.post('/users/reset-all-points', checkAdmin, async (req, res) => {
    try {
        const result = await adminService.resetAllUserPoints();
        res.json({ message: 'All user points reset successfully', count: result.count });
    } catch (error) {
        console.error('Error resetting all points:', error);
        res.status(500).json({ error: 'Failed to reset all points' });
    }
});

// Claims Management
router.get('/claims', checkAdmin, async (req, res) => {
    try {
        const status = req.query.status || 'all';
        const claims = await claimsService.getClaims(status);
        res.json(claims);
    } catch (error) {
        console.error('Error fetching claims:', error);
        res.status(500).json({ error: 'Failed to fetch claims' });
    }
});

// Public: Create Claim (No Auth Required)
router.post('/claims', async (req, res) => {
    try {
        const claim = await claimsService.createClaim(req.body);
        res.status(201).json(claim);
    } catch (error) {
        console.error('Error creating claim:', error);
        res.status(500).json({
            error: 'Failed to create claim',
            details: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

router.post('/claims/:id/process', checkAdmin, async (req, res) => {
    try {
        const { decision, notes } = req.body;
        if (!['approved', 'rejected'].includes(decision)) {
            return res.status(400).json({ error: 'Invalid decision' });
        }

        const claim = await claimsService.processClaim(req.params.id, decision, notes);
        res.json(claim);
    } catch (error) {
        console.error('Error processing claim:', error);
        res.status(500).json({ error: 'Failed to process claim' });
    }
});

module.exports = router;
