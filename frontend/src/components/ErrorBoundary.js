import React from 'react';
import { Link } from 'react-router-dom';
import { FaExclamationTriangle, FaHome, FaRedo } from 'react-icons/fa';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary]', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="container py-5">
          <div className="row justify-content-center">
            <div className="col-lg-6 text-center">
              <div className="card border-0 shadow-sm p-5" style={{ borderRadius: '20px' }}>
                <div className="mb-3" style={{ fontSize: '4rem', color: '#e76f51' }}>
                  <FaExclamationTriangle />
                </div>
                <h2 className="fw-bold mb-3" style={{ color: '#1b4332' }}>
                  Ops! Algo deu errado
                </h2>
                <p className="text-muted mb-4">
                  Ocorreu um erro inesperado. Tente recarregar a pagina ou volte ao inicio.
                </p>
                <div className="d-flex gap-3 justify-content-center">
                  <button className="btn btn-petcare px-4" onClick={this.handleReset}>
                    <FaRedo className="me-2" /> Tentar Novamente
                  </button>
                  <Link to="/" className="btn btn-petcare-outline px-4" onClick={this.handleReset}>
                    <FaHome className="me-2" /> Voltar ao Inicio
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
