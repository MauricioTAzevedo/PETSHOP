const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'petcare_secret_key_2024';

/**
 * Middleware de autenticacao para o backend.
 * Verifica o token JWT e popula req.user com os dados do usuario.
 * O token pode vir do header Authorization ou do header X-User-Data
 * (propagado pelo gateway).
 */
function authMiddleware(req, res, next) {
  // Tenta obter dados do usuario propagados pelo gateway
  const userDataHeader = req.headers['x-user-data'];
  if (userDataHeader) {
    try {
      req.user = JSON.parse(userDataHeader);
      return next();
    } catch {
      // Se falhar o parse, tenta pelo token
    }
  }

  // Tenta obter pelo token JWT diretamente
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Acesso nao autorizado. Token nao fornecido.'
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
      message: 'Token invalido ou expirado.'
    });
  }
}

/**
 * Middleware opcional de autenticacao.
 * Popula req.user se um token valido for fornecido, mas nao bloqueia a requisicao.
 */
function optionalAuth(req, res, next) {
  const userDataHeader = req.headers['x-user-data'];
  if (userDataHeader) {
    try {
      req.user = JSON.parse(userDataHeader);
    } catch {
      // ignora
    }
    return next();
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.replace('Bearer ', '');
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch {
      // Token invalido, segue sem usuario
    }
  }

  next();
}

module.exports = { authMiddleware, optionalAuth };
