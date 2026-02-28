import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaPaw, FaBars, FaTimes, FaUserMd, FaSignOutAlt, FaFileMedical, FaInfoCircle } from 'react-icons/fa';

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isLoggedIn = localStorage.getItem('petcare_token');
  const user = JSON.parse(localStorage.getItem('petcare_user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('petcare_token');
    localStorage.removeItem('petcare_user');
    navigate('/');
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar navbar-expand-lg navbar-petcare sticky-top">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <span className="brand-icon"><FaPaw /></span>
          PetCare
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          style={{ color: 'white', fontSize: '1.5rem' }}
        >
          {isOpen ? <FaTimes /> : <FaBars />}
        </button>

        <div className={`collapse navbar-collapse ${isOpen ? 'show' : ''}`}>
          <ul className="navbar-nav ms-auto align-items-lg-center gap-1">
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/')}`} to="/" onClick={() => setIsOpen(false)}>
                Inicio
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/consultas')}`} to="/consultas" onClick={() => setIsOpen(false)}>
                Consultas
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/agendar')}`} to="/agendar" onClick={() => setIsOpen(false)}>
                Agendar
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/meus-agendamentos')}`} to="/meus-agendamentos" onClick={() => setIsOpen(false)}>
                Meus Agendamentos
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/sobre')}`} to="/sobre" onClick={() => setIsOpen(false)}>
                <FaInfoCircle className="me-1" /> Sobre
              </Link>
            </li>

            {isLoggedIn && user?.role === 'profissional' ? (
              <>
                <li className="nav-item">
                  <Link
                    className={`nav-link ${isActive('/profissional/dashboard')}`}
                    to="/profissional/dashboard"
                    onClick={() => setIsOpen(false)}
                  >
                    <FaUserMd className="me-1" /> Dashboard
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className={`nav-link ${isActive('/profissional/prontuarios')}`}
                    to="/profissional/prontuarios"
                    onClick={() => setIsOpen(false)}
                  >
                    <FaFileMedical className="me-1" /> Prontuarios
                  </Link>
                </li>
                <li className="nav-item">
                  <button
                    className="nav-link btn btn-link"
                    onClick={() => { handleLogout(); setIsOpen(false); }}
                    style={{ color: 'rgba(255,255,255,0.85)' }}
                  >
                    <FaSignOutAlt className="me-1" /> Sair
                  </button>
                </li>
              </>
            ) : (
              <li className="nav-item">
                <Link
                  className={`nav-link ${isActive('/profissional/login')}`}
                  to="/profissional/login"
                  onClick={() => setIsOpen(false)}
                >
                  <FaUserMd className="me-1" /> Profissional
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
