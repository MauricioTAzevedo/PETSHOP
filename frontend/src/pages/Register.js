import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaUserMd, FaLock, FaUserPlus, FaKey, FaUser } from 'react-icons/fa';
import { register } from '../services/api';

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    name: '',
    registrationCode: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password || !form.name || !form.registrationCode) {
      toast.warning('Preencha todos os campos obrigatorios');
      return;
    }
    if (form.password.length < 6) {
      toast.warning('A senha deve ter pelo menos 6 caracteres');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.warning('As senhas nao coincidem');
      return;
    }

    setLoading(true);
    try {
      await register({
        username: form.username,
        password: form.password,
        name: form.name,
        registrationCode: form.registrationCode
      });
      toast.success('Cadastro realizado com sucesso! Faca login para continuar.');
      navigate('/profissional/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erro ao realizar cadastro');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6">
            <div className="register-card fade-in-up">
              <div className="text-center mb-3">
                <FaUserMd style={{ color: '#2d6a4f', fontSize: '4rem' }} />
              </div>
              <h3 className="text-center fw-bold mb-1" style={{ color: '#1b4332' }}>
                Cadastro Profissional
              </h3>
              <p className="text-center text-muted mb-4">
                Registre-se como profissional da clinica
              </p>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-bold" style={{ color: '#1b4332' }}>
                    <FaUser className="me-1" /> Nome Completo *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Dr(a). Nome Completo"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold" style={{ color: '#1b4332' }}>
                    <FaUserMd className="me-1" /> Usuario *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.username}
                    onChange={(e) => setForm(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="Escolha um nome de usuario"
                  />
                </div>
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label fw-bold" style={{ color: '#1b4332' }}>
                      <FaLock className="me-1" /> Senha *
                    </label>
                    <input
                      type="password"
                      className="form-control"
                      value={form.password}
                      onChange={(e) => setForm(prev => ({ ...prev, password: e.target.value }))}
                      placeholder="Minimo 6 caracteres"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold" style={{ color: '#1b4332' }}>
                      <FaLock className="me-1" /> Confirmar Senha *
                    </label>
                    <input
                      type="password"
                      className="form-control"
                      value={form.confirmPassword}
                      onChange={(e) => setForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      placeholder="Repita a senha"
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: '#1b4332' }}>
                    <FaKey className="me-1" /> Codigo de Registro *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.registrationCode}
                    onChange={(e) => setForm(prev => ({ ...prev, registrationCode: e.target.value }))}
                    placeholder="Codigo fornecido pela clinica"
                  />
                  <small className="text-muted">
                    Solicite o codigo de registro ao administrador da clinica.
                  </small>
                </div>

                <button
                  type="submit"
                  className="btn btn-petcare w-100 btn-lg"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Cadastrando...
                    </>
                  ) : (
                    <>
                      <FaUserPlus className="me-2" /> Cadastrar
                    </>
                  )}
                </button>
              </form>

              <div className="text-center mt-3">
                <p className="text-muted mb-0">
                  Ja tem uma conta?{' '}
                  <Link to="/profissional/login" style={{ color: '#2d6a4f', fontWeight: 600 }}>
                    Faca login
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

export default Register;
