import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaClock } from 'react-icons/fa';
import { getConsultations } from '../services/api';

function Consultations() {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConsultations();
  }, []);

  const loadConsultations = async () => {
    try {
      const res = await getConsultations();
      setConsultations(res.data.data);
    } catch {
      setConsultations([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
        <p className="mt-3">Carregando consultas...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <section className="hero-section" style={{ padding: '3rem 0' }}>
        <div className="container">
          <h1 className="fw-bold">Nossos Servicos</h1>
          <p>Conheca todos os servicos que oferecemos para o seu pet</p>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row g-4">
            {consultations.map((c) => (
              <div key={c.id} className="col-lg-4 col-md-6">
                <div className="card consultation-card">
                  <img
                    src={c.image}
                    alt={c.name}
                    className="card-img-top"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/400x300/2d6a4f/ffffff?text=PetCare'; }}
                  />
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{c.icon} {c.name}</h5>
                    <p className="text-muted small flex-grow-1">
                      {c.description.substring(0, 120)}...
                    </p>
                    <div className="d-flex align-items-center text-muted small mb-3">
                      <FaClock className="me-1" /> Duracao: {c.duration}
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="price-tag">R$ {c.price.toFixed(2)}</span>
                      <div className="d-flex gap-2">
                        <Link to={`/consultas/${c.id}`} className="btn btn-sm btn-petcare-outline">
                          Detalhes
                        </Link>
                        <Link to={`/agendar/${c.id}`} className="btn btn-sm btn-petcare">
                          Agendar <FaArrowRight size={10} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default Consultations;
