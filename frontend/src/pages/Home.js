import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  FaCalendarCheck, FaStethoscope, FaShieldAlt, FaClock,
  FaWhatsapp, FaArrowRight, FaStar, FaHeart, FaPaw,
  FaUserMd, FaAward
} from 'react-icons/fa';
import { getConsultations } from '../services/api';

function Home() {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [countersVisible, setCountersVisible] = useState(false);
  const counterRef = useRef(null);

  useEffect(() => {
    loadConsultations();
  }, []);

  // Intersection observer for counter animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCountersVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (counterRef.current) {
      observer.observe(counterRef.current);
    }
    return () => observer.disconnect();
  }, []);

  const loadConsultations = async () => {
    try {
      const res = await getConsultations();
      setConsultations(res.data.data.slice(0, 4));
    } catch {
      setConsultations([]);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: <FaStethoscope size={28} />,
      title: 'Profissionais Qualificados',
      desc: 'Equipe de veterinarios especializados com anos de experiencia no cuidado animal.'
    },
    {
      icon: <FaShieldAlt size={28} />,
      title: 'Atendimento Seguro',
      desc: 'Protocolos de seguranca rigorosos e equipamentos de ultima geracao.'
    },
    {
      icon: <FaClock size={28} />,
      title: 'Emergencia 24h',
      desc: 'Plantao 24 horas para emergencias. Seu pet nao pode esperar e nos entendemos isso.'
    },
    {
      icon: <FaCalendarCheck size={28} />,
      title: 'Agendamento Online',
      desc: 'Agende consultas de forma rapida e pratica pelo nosso site. Sem filas, sem espera.'
    }
  ];

  const testimonials = [
    {
      name: 'Maria Clara',
      pet: 'Tutora do Rex',
      initials: 'MC',
      text: 'Atendimento maravilhoso! A Dra. Ana cuidou do meu Rex com muito carinho. A clinica e muito bem equipada e o agendamento online e super pratico.',
      stars: 5
    },
    {
      name: 'Pedro Henrique',
      pet: 'Tutor da Luna',
      initials: 'PH',
      text: 'Excelente clinica! Minha gatinha Luna precisou de atendimento de emergencia e foi atendida rapidamente. Equipe muito profissional e atenciosa.',
      stars: 5
    },
    {
      name: 'Juliana Santos',
      pet: 'Tutora do Buddy',
      initials: 'JS',
      text: 'Recomendo de olhos fechados! O Dr. Carlos diagnosticou a alergia do Buddy e o tratamento foi perfeito. Hoje ele esta saudavel e feliz!',
      stars: 5
    }
  ];

  const counters = [
    { value: 5000, suffix: '+', label: 'Pets Atendidos', icon: <FaPaw /> },
    { value: 15, suffix: '+', label: 'Anos de Experiencia', icon: <FaAward /> },
    { value: 8, suffix: '', label: 'Especialidades', icon: <FaStethoscope /> },
    { value: 3, suffix: '', label: 'Veterinarios', icon: <FaUserMd /> }
  ];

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
            {features.map((feat, i) => (
              <div key={i} className={`col-lg-3 col-md-6 fade-in-up stagger-${i + 1}`}>
                <div className="feature-card">
                  <div className="feature-icon">
                    {feat.icon}
                  </div>
                  <h5 className="fw-bold mb-2">{feat.title}</h5>
                  <p className="text-muted small mb-0">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Animated Counters */}
      <section className="counter-section" ref={counterRef}>
        <div className="container">
          <div className="row g-4">
            {counters.map((counter, i) => (
              <div key={i} className="col-lg-3 col-md-6 col-6">
                <div className="counter-item">
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem', opacity: 0.7 }}>
                    {counter.icon}
                  </div>
                  <div className="counter-value">
                    {countersVisible ? (
                      <AnimatedCounter target={counter.value} suffix={counter.suffix} />
                    ) : (
                      <span>0{counter.suffix}</span>
                    )}
                  </div>
                  <div className="counter-label">{counter.label}</div>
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
              {consultations.map((c, i) => (
                <div key={c.id} className={`col-lg-3 col-md-6 fade-in-up stagger-${i + 1}`}>
                  <div className="card consultation-card">
                    <div className="card-img-wrapper">
                      <img
                        src={c.image}
                        alt={c.name}
                        className="card-img-top"
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/400x300/2d6a4f/ffffff?text=PetCare'; }}
                      />
                    </div>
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

      {/* Testimonials */}
      <section className="py-5">
        <div className="container">
          <div className="section-header">
            <h2>O Que Dizem Nossos Clientes</h2>
            <div className="divider"></div>
            <p>Depoimentos de tutores satisfeitos com nosso atendimento</p>
          </div>
          <div className="row g-4">
            {testimonials.map((t, i) => (
              <div key={i} className={`col-lg-4 col-md-6 fade-in-up stagger-${i + 1}`}>
                <div className="testimonial-card">
                  <div className="stars">
                    {[...Array(t.stars)].map((_, j) => (
                      <FaStar key={j} />
                    ))}
                  </div>
                  <p className="testimonial-text">{t.text}</p>
                  <div className="testimonial-author">
                    <div className="testimonial-avatar">{t.initials}</div>
                    <div>
                      <strong style={{ color: '#1b4332' }}>{t.name}</strong>
                      <br />
                      <small className="text-muted">{t.pet}</small>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-5">
        <div className="container">
          <div className="cta-section text-center">
            <div className="row justify-content-center">
              <div className="col-lg-8">
                <FaHeart size={40} style={{ color: '#e76f51', marginBottom: '1rem' }} />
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
        </div>
      </section>
    </div>
  );
}

/* Animated counter component */
function AnimatedCounter({ target, suffix }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 2000;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target]);

  return <span>{count.toLocaleString('pt-BR')}{suffix}</span>;
}

export default Home;
