/**
 * PetCare Veterinaria - Combined Server (Gateway + Backend)
 * 
 * This is the single deployment entry point for Render.com
 * It combines the gateway security features (helmet, rate limiting, CORS, auth)
 * with the backend routes, eliminating the need for a separate proxy.
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');

// Import backend routes and gateway auth directly
const backendRoutes = require('./backend/src/routes/api');
const gatewayAuth = require('./gateway/src/middleware/auth');

const app = express();
const PORT = process.env.PORT || 3002;

// Allowed origins for CORS
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3002',
  'https://mauriciotazevedo.github.io'
];

// ========== SECURITY ==========
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false
}));

// ========== CORS ==========
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      return callback(null, true);
    }
    return callback(new Error('CORS not allowed'), false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// ========== LOGGING ==========
app.use(morgan(':method :url :status :response-time ms'));

// ========== RATE LIMITING ==========
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { success: false, message: 'Muitas requisicoes. Tente novamente em 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false
});
app.use(globalLimiter);

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Muitas tentativas de login. Tente novamente em 15 minutos.' }
});
app.use('/api/auth/login', loginLimiter);

const paymentLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { success: false, message: 'Muitas tentativas de pagamento. Aguarde um momento.' }
});
app.use('/api/payments', paymentLimiter);

// ========== BODY PARSING ==========
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ========== GATEWAY AUTH MIDDLEWARE ==========
app.use(gatewayAuth);

// ========== HEALTH CHECK ==========
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'petcare-combined',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ========== BACKEND ROUTES ==========
app.use('/api', backendRoutes);

// ========== 404 ==========
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Rota nao encontrada' });
});

// ========== ERROR HANDLER ==========
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err.message);
  res.status(500).json({ success: false, message: 'Erro interno do servidor' });
});

// ========== START ==========
app.listen(PORT, () => {
  console.log(`[PETCARE] Servidor combinado rodando na porta ${PORT}`);
  console.log(`[PETCARE] http://localhost:${PORT}`);
  console.log(`[PETCARE] Ambiente: ${process.env.NODE_ENV || 'development'}`);
});
