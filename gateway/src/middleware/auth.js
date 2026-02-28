const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'petcare_secret_key_2024';

// Rotas que nao precisam de autenticacao (match exato)
const publicRoutes = [
  { path: '/api/consultations', method: 'GET' },
  { path: '/api/auth/login', method: 'POST' },
  { path: '/api/auth/register', method: 'POST' },
  { path: '/api/appointments', method: 'POST' },
  { path: '/api/slots', method: 'GET' },
  { path: '/api/payments', method: 'POST' },
  { path: '/health', method: 'GET' },
];

function isPublicRoute(path, method) {
  return publicRoutes.some(route => path === route.path && method === route.method);
}

function authMiddleware(req, res, next) {
  // Rotas publicas passam direto
  if (isPublicRoute(req.path, req.method)) {
    return next();
  }

  // Rotas GET para consultas individuais
  if (req.path.startsWith('/api/consultations/') && req.method === 'GET') {
    return next();
  }

  // Rotas GET para agendamento individual (por ID)
  if (req.path.match(/^\/api\/appointments\/[a-f0-9-]+$/) && req.method === 'GET') {
    return next();
  }

  // Busca de agendamentos por CPF (publico para clientes)
  if (req.path === '/api/appointments' && req.method === 'GET' && req.query.cpf) {
    return next();
  }

  // Busca de prontuarios por CPF (publico para clientes)
  if (req.path === '/api/medical-records' && req.method === 'GET' && req.query.cpf) {
    return next();
  }

  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Acesso nao autorizado. Faca login como profissional.'
    });
  }

  const token = authHeader.replace('Bearer ', '');

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Token invalido ou expirado. Faca login novamente.'
    });
  }
}

module.exports = authMiddleware;
