import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarCheck, FaStethoscope, FaShieldAlt, FaClock, FaWhatsapp, FaArrowRight } from 'react-icons/fa';
import { getConsultations } from '../services/api';

function Home() {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConsultations();
  }, []);

  const loadConsultations = async () => {
    try {
      const res = await getConsultations();
      setConsultations(res.data.data.slice(0, 4));
    } catch {
      // Em caso de erro, usar dados estaticos
      setConsultations([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container position-relative">
          <div className="row align-items-center">
            <div className="col-lg-7">
              <h1 className="fade-in-up">Seu pet merece o melhor cuidado</h1>
              <p className="fade-in-up mb-4">
                Clinica veterinaria completa com profissionais dedicados e apaixonados
                por animais. Agende uma consulta hoje mesmo e cuide da saude do seu melhor amigo.
              </p>
              <div className="d-flex gap-3 flex-wrap fade-in-up">
                <Link to="/agendar" className="btn btn-light btn-lg px-4" style={{ color: '#2d6a4f', fontWeight: 700, borderRadius: '12px' }}>
                  <FaCalendarCheck className="me-2" /> Agendar Consulta
                </Link>
                <a
                  href="https://wa.me/5511999999999"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp btn-lg px-4"
                >
                  <FaWhatsapp className="me-2" /> WhatsApp
                </a>
              </div>
            </div>
          </div>
          <div className="hero-icon d-none d-lg-block">🐾</div>
        </div>
      </section>

      {/* Features */}
      <section className="py-5">
        <div className="container">
          <div className="row g-4">
            {[
              { icon: <FaStethoscope size={40} />, title: 'Profissionais Qualificados', desc: 'Equipe de veterinarios especializados com anos de experiencia no cuidado animal.' },
              { icon: <FaShieldAlt size={40} />, title: 'Atendimento Seguro', desc: 'Protocolos de seguranca rigorosos e equipamentos de ultima geracao.' },
              { icon: <FaClock size={40} />, title: 'Emergencia 24h', desc: 'Plantao 24 horas para emergencias. Seu pet nao pode esperar e nos entendemos isso.' },
              { icon: <FaCalendarCheck size={40} />, title: 'Agendamento Online', desc: 'Agende consultas de forma rapida e pratica pelo nosso site. Sem filas, sem espera.' }
            ].map((feat, i) => (
              <div key={i} className="col-lg-3 col-md-6">
                <div className="text-center p-4 h-100">
                  <div className="mb-3" style={{ color: '#2d6a4f' }}>{feat.icon}</div>
                  <h5 className="fw-bold mb-2">{feat.title}</h5>
                  <p className="text-muted small">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Consultas em destaque */}
      <section className="py-5" style={{ background: '#f0f4f0' }}>
        <div className="container">
          <div className="section-header">
            <h2>Nossos Servicos</h2>
            <div className="divider"></div>
            <p>Oferecemos uma ampla variedade de servicos para cuidar do seu pet</p>
          </div>

          {loading ? (
            <div className="loading-spinner">
              <div className="spinner-border text-success" role="status">
                <span className="visually-hidden">Carregando...</span>
              </div>
              <p className="mt-2">Carregando servicos...</p>
            </div>
          ) : (
            <div className="row g-4">
              {consultations.map((c) => (
                <div key={c.id} className="col-lg-3 col-md-6">
                  <div className="card consultation-card">
                    <img
                      src={c.image}
                      alt={c.name}
                      className="card-img-top"
                      onError={(e) => { e.target.src = 'https://via.placeholder.com/400x300/2d6a4f/ffffff?text=PetCare'; }}
                    />
                    <div className="card-body d-flex flex-column">
                      <h5 className="card-title">{c.icon} {c.name}</h5>
                      <p className="text-muted small flex-grow-1">{c.description.substring(0, 100)}...</p>
                      <div className="d-flex justify-content-between align-items-center mt-3">
                        <span className="price-tag">R$ {c.price.toFixed(2)}</span>
                        <Link to={`/consultas/${c.id}`} className="btn btn-sm btn-petcare-outline">
                          Detalhes <FaArrowRight size={12} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-4">
            <Link to="/consultas" className="btn btn-petcare btn-lg px-5">
              Ver Todos os Servicos <FaArrowRight className="ms-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8 text-center">
              <h2 className="fw-bold mb-3" style={{ color: '#1b4332' }}>
                Pronto para cuidar do seu pet?
              </h2>
              <p className="text-muted mb-4 fs-5">
                Agende uma consulta agora mesmo. E rapido, facil e seguro.
                Seu pet agradece!
              </p>
              <div className="d-flex gap-3 justify-content-center flex-wrap">
                <Link to="/agendar" className="btn btn-petcare btn-lg px-5">
                  <FaCalendarCheck className="me-2" /> Agendar Agora
                </Link>
                <a
                  href="https://wa.me/5511999999999?text=Ola!%20Gostaria%20de%20agendar%20uma%20consulta"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp btn-lg px-5"
                >
                  <FaWhatsapp className="me-2" /> Falar pelo WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
