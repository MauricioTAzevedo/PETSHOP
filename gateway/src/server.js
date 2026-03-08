require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const { createProxyMiddleware } = require('http-proxy-middleware');
const authMiddleware = require('./middleware/auth');

const app = express();
const PORT = process.env.GATEWAY_PORT || 3002;
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';
const ALLOWED_ORIGINS = [CORS_ORIGIN, 'https://mauriciotazevedo.github.io'];

// Seguranca
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false
}));

// CORS
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (ALLOWED_ORIGINS.indexOf(origin) !== -1) {
      return callback(null, true);
    }
    return callback(new Error('CORS not allowed'), false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Logging
app.use(morgan(':method :url :status :response-time ms'));

// Rate limiting global
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { success: false, message: 'Muitas requisicoes. Tente novamente em 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false
});
app.use(globalLimiter);

// Rate limiting para login (mais restritivo)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Muitas tentativas de login. Tente novamente em 15 minutos.' }
});
app.use('/api/auth/login', loginLimiter);

// Rate limiting para pagamentos (restritivo)
const paymentLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { success: false, message: 'Muitas tentativas de pagamento. Aguarde um momento.' }
});
app.use('/api/payments', paymentLimiter);

// Parse JSON para o middleware de auth poder ler o body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware de autenticacao
app.use(authMiddleware);

// Health check do gateway
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'petcare-gateway',
    timestamp: new Date().toISOString(),
    backend: BACKEND_URL
  });
});

// Proxy para o backend
app.use('/api', createProxyMiddleware({
  target: BACKEND_URL,
  changeOrigin: true,
  pathRewrite: { '^/api': '/api' },
  onError: (err, req, res) => {
    console.error('[GATEWAY ERROR]', err.message);
    res.status(502).json({
      success: false,
      message: 'Servico temporariamente indisponivel. Tente novamente.'
    });
  },
  onProxyReq: (proxyReq, req) => {
    // Propagar dados do usuario autenticado para o backend
    if (req.user) {
      proxyReq.setHeader('X-User-Data', JSON.stringify(req.user));
    }

    // Reescrever o body pois ja foi parseado
    if (req.body && Object.keys(req.body).length > 0) {
      const bodyData = JSON.stringify(req.body);
      proxyReq.setHeader('Content-Type', 'application/json');
      proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
      proxyReq.write(bodyData);
    }
  }
}));

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Rota nao encontrada no gateway' });
});

app.listen(PORT, () => {
  console.log(`[GATEWAY] API Gateway rodando na porta ${PORT}`);
  console.log(`[GATEWAY] http://localhost:${PORT}`);
  console.log(`[GATEWAY] Proxy -> Backend: ${BACKEND_URL}`);
});
