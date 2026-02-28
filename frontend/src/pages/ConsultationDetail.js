import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaClock, FaCalendarCheck, FaArrowLeft, FaWhatsapp } from 'react-icons/fa';
import { getConsultationById } from '../services/api';

function ConsultationDetail() {
  const { id } = useParams();
  const [consultation, setConsultation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConsultation();
    // eslint-disable-next-line
  }, [id]);

  const loadConsultation = async () => {
    try {
      const res = await getConsultationById(id);
      setConsultation(res.data.data);
    } catch {
      setConsultation(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-success" role="status" />
        <p className="mt-3">Carregando detalhes...</p>
      </div>
    );
  }

  if (!consultation) {
    return (
      <div className="container py-5 text-center">
        <h2>Consulta nao encontrada</h2>
        <Link to="/consultas" className="btn btn-petcare mt-3">Voltar para Consultas</Link>
      </div>
    );
  }

  return (
    <div>
      <section className="hero-section" style={{ padding: '2.5rem 0' }}>
        <div className="container">
          <Link to="/consultas" className="text-white text-decoration-none mb-3 d-inline-block">
            <FaArrowLeft className="me-2" /> Voltar para Consultas
          </Link>
          <h1 className="fw-bold">{consultation.icon} {consultation.name}</h1>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row g-4">
            {/* Imagem */}
            <div className="col-lg-6">
              <img
                src={consultation.image}
                alt={consultation.name}
                className="consultation-detail-img"
                onError={(e) => { e.target.src = 'https://via.placeholder.com/600x350/2d6a4f/ffffff?text=PetCare'; }}
              />
            </div>

            {/* Detalhes */}
            <div className="col-lg-6">
              <div className="mb-4">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <span className="price-tag" style={{ fontSize: '1.3rem' }}>
                    R$ {consultation.price.toFixed(2)}
                  </span>
                  <span className="duration-tag">
                    <FaClock /> {consultation.duration}
                  </span>
                </div>
                <p className="fs-5 text-muted">{consultation.description}</p>
              </div>

              <div className="mb-4">
                <h4 className="fw-bold mb-3" style={{ color: '#1b4332' }}>O que esta incluso:</h4>
                <ul className="detail-list list-unstyled">
                  {consultation.details.map((detail, i) => (
                    <li key={i}>{detail}</li>
                  ))}
                </ul>
              </div>

              <div className="d-flex gap-3 flex-wrap">
                <Link to={`/agendar/${consultation.id}`} className="btn btn-petcare btn-lg px-4">
                  <FaCalendarCheck className="me-2" /> Agendar Esta Consulta
                </Link>
                <a
                  href={`https://wa.me/5511999999999?text=Ola! Gostaria de saber mais sobre ${consultation.name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp btn-lg px-4"
                >
                  <FaWhatsapp className="me-2" /> Tirar Duvidas
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ConsultationDetail;
