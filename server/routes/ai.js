const express = require('express');
const router = express.Router();
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const path = require('path');

const upload = multer({ dest: path.join(__dirname, '..', 'uploads') }); // Use absolute path
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5000';

router.post('/detect', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image uploaded' });
        }

        const formData = new FormData();
        formData.append('file', fs.createReadStream(req.file.path), req.file.originalname);

        const response = await axios.post(`${AI_SERVICE_URL}/detect`, formData, {
            headers: {
                ...formData.getHeaders()
            }
        });

        // Cleanup uploaded file after sending
        fs.unlinkSync(req.file.path);

        res.json(response.data);
    } catch (error) {
        console.error('AI Service Error:', error.message);
        if (error.response) {
            console.error('AI Service Response Data:', error.response.data);
            console.error('AI Service Status:', error.response.status);
        }
        res.status(500).json({ error: 'Failed to process image with AI service', details: error.response?.data });
    }
});

router.post('/analyze-hybrid', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image uploaded' });
        }

        const formData = new FormData();
        formData.append('file', fs.createReadStream(req.file.path), req.file.originalname);

        // Pass optional context
        if (req.body.context) {
            formData.append('context', req.body.context);
        }

        const response = await axios.post(`${AI_SERVICE_URL}/analyze-hybrid`, formData, {
            headers: {
                ...formData.getHeaders()
            }
        });

        // Cleanup uploaded file after sending
        fs.unlinkSync(req.file.path);

        res.json(response.data);
    } catch (error) {
        console.error('AI Hybrid Service Error:', error.message);
        if (error.response) {
            console.error('AI Hybrid Service Response Data:', error.response.data);
            console.error('AI Hybrid Service Status:', error.response.status);
        }
        res.status(500).json({
            error: 'Failed to process image with Hybrid AI service',
            details: error.response?.data || error.message,
            target_url: `${AI_SERVICE_URL}/analyze-hybrid` // Help debug if URL is wrong
        });
    }
});

router.post('/chat', upload.none(), async (req, res) => {
    try {
        const formData = new FormData();
        formData.append('message', req.body.message);
        if (req.body.context) {
            formData.append('context', req.body.context);
        }

        const response = await axios.post(`${AI_SERVICE_URL}/chat`, formData, {
            headers: {
                ...formData.getHeaders()
            }
        });

        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to chat with AI service' });
    }
});

router.post('/feedback', async (req, res) => {
    try {
        const { itemId, imageUrl, predictedClass, predictedConfidence, actualClass, isCorrect, notes } = req.body;
        // Validate required fields
        if (isCorrect === undefined || !imageUrl) {
            return res.status(400).json({ error: 'Missing required fields (isCorrect, imageUrl)' });
        }

        const TrainingService = require('../services/TrainingService');
        const result = await TrainingService.handleFeedback(
            itemId,
            imageUrl,
            predictedClass,
            predictedConfidence,
            actualClass,
            isCorrect,
            notes
        );
        res.json(result);
    } catch (error) {
        console.error('Feedback Error:', error);
        res.status(500).json({ error: 'Failed to process feedback' });
    }
});

module.exports = router;
