import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaUserMd, FaLock, FaSignInAlt } from 'react-icons/fa';
import { login } from '../services/api';

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      toast.warning('Preencha todos os campos');
      return;
    }

    setLoading(true);
    try {
      const res = await login(form);
      const { token, username, role } = res.data.data;
      localStorage.setItem('petcare_token', token);
      localStorage.setItem('petcare_user', JSON.stringify({ username, role }));
      toast.success('Login realizado com sucesso!');
      navigate('/profissional/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5">
            <div className="login-card fade-in-up">
              <div className="login-icon">
                <FaUserMd style={{ color: '#2d6a4f' }} />
              </div>
              <h3 className="text-center fw-bold mb-1" style={{ color: '#1b4332' }}>
                Area do Profissional
              </h3>
              <p className="text-center text-muted mb-4">
                Acesse o painel administrativo da clinica
              </p>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-bold" style={{ color: '#1b4332' }}>
                    <FaUserMd className="me-1" /> Usuario
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    style={{ border: '2px solid #e9ecef', borderRadius: '10px', padding: '0.7rem 1rem' }}
                    value={form.username}
                    onChange={(e) => setForm(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="Digite seu usuario"
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: '#1b4332' }}>
                    <FaLock className="me-1" /> Senha
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    style={{ border: '2px solid #e9ecef', borderRadius: '10px', padding: '0.7rem 1rem' }}
                    value={form.password}
                    onChange={(e) => setForm(prev => ({ ...prev, password: e.target.value }))}
                    placeholder="Digite sua senha"
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-petcare w-100 btn-lg"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Entrando...
                    </>
                  ) : (
                    <>
                      <FaSignInAlt className="me-2" /> Entrar
                    </>
                  )}
                </button>
              </form>

              <div className="mt-4 p-3 rounded" style={{ background: '#f8f9fa' }}>
                <small className="text-muted">
                  <strong>Credenciais de demonstracao:</strong><br />
                  Usuario: <code>admin</code><br />
                  Senha: <code>admin123</code>
                </small>
              </div>

              <div className="text-center mt-3">
                <p className="text-muted mb-0">
                  Nao tem uma conta?{' '}
                  <Link to="/profissional/cadastro" style={{ color: '#2d6a4f', fontWeight: 600 }}>
                    Cadastre-se
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
