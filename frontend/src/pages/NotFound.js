import React from 'react';
import { Link } from 'react-router-dom';
import { FaHome, FaSearch, FaArrowLeft } from 'react-icons/fa';

function NotFound() {
  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-6 text-center">
          <div className="card border-0 shadow-sm p-5" style={{ borderRadius: '20px' }}>
            <div style={{ fontSize: '6rem', opacity: 0.3 }}>🐾</div>
            <h1 className="fw-bold mb-2" style={{ color: '#1b4332', fontSize: '4rem' }}>404</h1>
            <h3 className="fw-bold mb-3" style={{ color: '#2d6a4f' }}>
              Pagina nao encontrada
            </h3>
            <p className="text-muted mb-4">
              A pagina que voce esta procurando nao existe ou foi movida.
              Parece que seu pet explorou um caminho desconhecido!
            </p>
            <div className="d-flex gap-3 justify-content-center flex-wrap">
              <Link to="/" className="btn btn-petcare px-4">
                <FaHome className="me-2" /> Voltar ao Inicio
              </Link>
              <Link to="/consultas" className="btn btn-petcare-outline px-4">
                <FaSearch className="me-2" /> Ver Servicos
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
