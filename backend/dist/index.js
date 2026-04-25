"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const hono_1 = require("hono");
const cors_1 = require("hono/cors");
const logger_1 = require("hono/logger");
const compress_1 = require("hono/compress");
const node_server_1 = require("@hono/node-server");
const analyze_1 = __importDefault(require("./routes/analyze"));
const config_1 = require("./utils/config");
const app = new hono_1.Hono();
// Middleware
app.use('*', (0, logger_1.logger)());
app.use('*', (0, cors_1.cors)({
    origin: ['http://localhost:3000', 'http://localhost:3001', 'https://ai-resume-shortlister.vercel.app'],
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
}));
app.use('*', (0, compress_1.compress)());
// Health check endpoint
app.get('/health', (c) => {
    return c.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});
// Root endpoint
app.get('/', (c) => {
    return c.json({
        message: 'AI Resume Shortlister API',
        version: '1.0.0',
        endpoints: {
            health: '/health',
            analyze: '/analyze'
        }
    });
});
// Routes
app.route('/analyze', analyze_1.default);
// Error handling
app.onError((err, c) => {
    console.error('Application error:', err);
    return c.json({
        error: 'Internal server error',
        message: err.message,
        timestamp: new Date().toISOString()
    }, 500);
});
// 404 handler
app.notFound((c) => {
    return c.json({
        error: 'Not found',
        message: 'The requested endpoint does not exist',
        timestamp: new Date().toISOString()
    }, 404);
});
const config = (0, config_1.getConfig)();
const port = config.server.port;
console.log(`🚀 Starting AI Resume Shortlister API on port ${port}`);
console.log(`📊 Environment: ${config.server.nodeEnv}`);
console.log(`🔗 Health check: http://localhost:${port}/health`);
exports.default = {
    port,
    fetch: app.fetch,
};
// Start the server
(0, node_server_1.serve)({
    fetch: app.fetch,
    port: port,
});
console.log(`✅ Server running on http://localhost:${port}`);
