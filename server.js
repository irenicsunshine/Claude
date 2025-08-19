const express = require('express');
const cors = require('cors');
const path = require('path');
const { Anthropic } = require('@anthropic-ai/sdk');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Chat endpoint with streaming
app.post('/api/chat', async (req, res) => {
  try {
    const { message, conversation = [] } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Set headers for streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Transfer-Encoding', 'chunked');

    const stream = await anthropic.messages.create({
      model: 'claude-3-opus-20240229',
      max_tokens: 1000,
      messages: [...conversation, { role: 'user', content: message }],
      stream: true,
    });

    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta && chunk.delta.text) {
        res.write(`data: ${JSON.stringify({ content: chunk.delta.text })}\n\n`);
      }
    }

    if (!res.headersSent) {
      res.end();
    }
  } catch (error) {
    console.error('API Error:', error);
    
    if (!res.headersSent) {
      if (error.status === 400 && error.error?.type === 'invalid_request_error') {
        return res.status(402).json({ 
          error: 'Insufficient API credits',
          message: 'Please add credits to your Anthropic account',
          resolution: 'Visit https://console.anthropic.com/settings/plans to upgrade'
        });
      }
      
      res.status(500).json({ 
        error: 'Internal server error',
        message: error.message 
      });
    }
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Handle port conflicts
const startServer = (port) => {
  const server = app.listen(port, HOST, () => {
    console.log(`🚀 Claude Interface server running on http://${HOST}:${port}`);
    console.log(`📝 Make sure to set your ANTHROPIC_API_KEY in .env file`);
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is in use, trying port ${parseInt(port) + 1}...`);
      startServer(parseInt(port) + 1);
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });

  // Handle process termination
  process.on('SIGTERM', () => {
    console.log('SIGTERM received. Shutting down gracefully');
    server.close(() => {
      console.log('Process terminated');
    });
  });

  process.on('SIGINT', () => {
    console.log('SIGINT received. Shutting down gracefully');
    server.close(() => {
      console.log('Process terminated');
    });
  });
};

// Start the server
startServer(PORT);
