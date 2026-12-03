const express = require('express');
const router = express.Router();

// Python InLegalBERT server address
const PYTHON_SERVER = 'http://localhost:8001';

/**
 * Attempt to call the InLegalBERT Python server.
 * Falls back to the legacy Naive Bayes model if Python server is unreachable.
 */
async function callPythonServer(documentText) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000); // 8s timeout

    try {
        const response = await fetch(`${PYTHON_SERVER}/predict`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: documentText }),
            signal: controller.signal,
        });

        if (!response.ok) {
            throw new Error(`Python server returned ${response.status}`);
        }

        return await response.json();
    } finally {
        clearTimeout(timeout);
    }
}

router.post('/analyze_document', async (req, res) => {
    try {
        const { documentText } = req.body;

        if (!documentText) {
            return res.status(400).json({ error: 'documentText is required' });
        }

        // ── Call InLegalBERT Python inference server ──
        try {
            const result = await callPythonServer(documentText);
            res.json({ ...result, fallback: false });
        } catch (err) {
            console.warn('⚠️  InLegalBERT server unavailable:', err.message);
            res.status(503).json({
                error: 'ML server unavailable',
                message: 'The InLegalBERT inference server is not running. Start it with: uvicorn server:app --port 8001 (from backend/models/)',
            });
        }
    } catch (error) {
        console.error('Error analyzing document:', error);
        res.status(500).json({ error: 'Failed to analyze document' });
    }
});

module.exports = router;
