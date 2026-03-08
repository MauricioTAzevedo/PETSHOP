import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaHeart, FaGraduationCap, FaMedal, FaUsers,
  FaCalendarCheck, FaWhatsapp, FaCheckCircle, FaMapMarkerAlt,
  FaPaw, FaClock, FaAward, FaHandHoldingHeart
} from 'react-icons/fa';

function About() {
  const team = [
    {
      name: 'Dra. Ana Silva',
      role: 'Clinica Geral e Cirurgia',
      experience: '12 anos de experiencia',
      image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&h=300&fit=crop&crop=face'
    },
    {
      name: 'Dr. Carlos Santos',
      role: 'Dermatologia e Alergias',
      experience: '8 anos de experiencia',
      image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&h=300&fit=crop&crop=face'
    },
    {
      name: 'Dra. Julia Oliveira',
      role: 'Odontologia Veterinaria',
      experience: '10 anos de experiencia',
      image: 'https://images.unsplash.com/photo-1594824476967-48c8b964ac31?w=300&h=300&fit=crop&crop=face'
    }
  ];

  const timeline = [
    { year: '2009', title: 'Fundacao', desc: 'A PetCare nasceu com o sonho de oferecer atendimento veterinario de excelencia.', icon: <FaPaw /> },
    { year: '2013', title: 'Expansao', desc: 'Ampliamos nossa equipe e inauguramos novas especialidades como dermatologia e odontologia.', icon: <FaUsers /> },
    { year: '2018', title: 'Modernizacao', desc: 'Investimos em equipamentos de ultima geracao e laboratorio proprio para diagnosticos rapidos.', icon: <FaAward /> },
    { year: '2024', title: 'Era Digital', desc: 'Lancamento do sistema de agendamento online e prontuarios digitais para mais praticidade.', icon: <FaCalendarCheck /> }
  ];

  const values = [
    {
      title: 'Saude em Primeiro Lugar',
      desc: 'Priorizamos a saude e o bem-estar de cada animal, oferecendo diagnosticos precisos e tratamentos eficazes.',
      icon: <FaCheckCircle size={32} />
    },
    {
      title: 'Atendimento Humanizado',
      desc: 'Tratamos cada pet com carinho e seus tutores com respeito, criando um ambiente acolhedor e seguro.',
      icon: <FaHandHoldingHeart size={32} />
    },
    {
      title: 'Prevencao e Educacao',
      desc: 'Acreditamos na medicina preventiva e educamos os tutores sobre os melhores cuidados para seus animais.',
      icon: <FaGraduationCap size={32} />
    }
  ];

  return (
    <div>
      {/* Hero */}
      <section className="hero-section" style={{ padding: '3rem 0' }}>
        <div className="container">
          <h1 className="fade-in-up fw-bold">Sobre a PetCare</h1>
          <p className="fade-in-up">Conheca nossa historia e nosso compromisso com a saude do seu pet</p>
        </div>
      </section>

      {/* Quem somos */}
      <section className="py-5">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6 fade-in-left">
              <img
                src="https://images.unsplash.com/photo-1629740067905-bd3f515aa553?w=600&h=400&fit=crop"
                alt="Clinica PetCare"
                className="w-100"
                style={{ borderRadius: '20px', boxShadow: '0 8px 30px rgba(0,0,0,0.12)' }}
                onError={(e) => { e.target.src = 'https://via.placeholder.com/600x400/2d6a4f/ffffff?text=PetCare'; }}
              />
            </div>
            <div className="col-lg-6 fade-in-right">
              <h2 className="fw-bold mb-3" style={{ color: '#1b4332' }}>
                <FaHeart className="me-2" style={{ color: '#e76f51' }} />
                Quem Somos
              </h2>
              <p className="text-muted fs-5 mb-3">
                A PetCare Veterinaria nasceu da paixao por animais e do desejo de oferecer
                atendimento veterinario de excelencia. Desde nossa fundacao, cuidamos de milhares
                de pets com muito amor, dedicacao e profissionalismo.
              </p>
              <p className="text-muted">
                Nossa clinica conta com equipamentos modernos, laboratorio proprio e uma equipe
                de veterinarios altamente qualificados. Acreditamos que cada animal merece o
                melhor tratamento possivel, e trabalhamos diariamente para garantir isso.
              </p>
              <div className="row g-3 mt-3">
                {[
                  { icon: <FaUsers />, value: '5.000+', label: 'Clientes atendidos' },
                  { icon: <FaGraduationCap />, value: '15+', label: 'Anos de experiencia' },
                  { icon: <FaMedal />, value: '100%', label: 'Dedicacao' }
                ].map((stat, i) => (
                  <div key={i} className="col-4 text-center">
                    <div className="about-stat-card">
                      <div className="fs-4 mb-1" style={{ color: '#2d6a4f' }}>{stat.icon}</div>
                      <div className="stat-number" style={{ fontSize: '1.8rem' }}>{stat.value}</div>
                      <div className="stat-text">{stat.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline - Nossa Historia */}
      <section className="counter-section">
        <div className="container">
          <div className="section-header" style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ color: 'white' }}>Nossa Trajetoria</h2>
            <div className="divider" style={{ background: 'linear-gradient(to right, var(--secondary), #fff)' }}></div>
          </div>
          <div className="row g-4">
            {timeline.map((item, i) => (
              <div key={i} className={`col-lg-3 col-md-6 fade-in-up stagger-${i + 1}`}>
                <div className="glass-card text-center p-4 h-100" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.75rem', opacity: 0.8 }}>{item.icon}</div>
                  <div style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 900, fontSize: '1.8rem', marginBottom: '0.25rem' }}>{item.year}</div>
                  <h5 className="fw-bold mb-2" style={{ color: 'rgba(255,255,255,0.95)' }}>{item.title}</h5>
                  <p className="mb-0" style={{ fontSize: '0.9rem', opacity: 0.8 }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Nossa Missao */}
      <section className="py-5" style={{ background: '#f0f4f0' }}>
        <div className="container">
          <div className="section-header">
            <h2>Nossa Missao</h2>
            <div className="divider"></div>
          </div>
          <div className="row g-4">
            {values.map((item, i) => (
              <div key={i} className={`col-lg-4 fade-in-up stagger-${i + 1}`}>
                <div className="feature-card">
                  <div className="feature-icon">
                    {item.icon}
                  </div>
                  <h5 className="fw-bold" style={{ color: '#1b4332' }}>{item.title}</h5>
                  <p className="text-muted mb-0">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Equipe */}
      <section className="py-5">
        <div className="container">
          <div className="section-header">
            <h2>Nossa Equipe</h2>
            <div className="divider"></div>
            <p>Profissionais qualificados e apaixonados pelo que fazem</p>
          </div>
          <div className="row g-4 justify-content-center">
            {team.map((member, i) => (
              <div key={i} className={`col-lg-4 col-md-6 fade-in-up stagger-${i + 1}`}>
                <div className="card team-card text-center h-100">
                  <div style={{ overflow: 'hidden' }}>
                    <img
                      src={member.image}
                      alt={member.name}
                      onError={(e) => { e.target.src = 'https://via.placeholder.com/300x280/2d6a4f/ffffff?text=Veterinario'; }}
                    />
                  </div>
                  <div className="card-body p-4">
                    <h5 className="fw-bold mb-1" style={{ color: '#1b4332' }}>{member.name}</h5>
                    <p className="mb-1" style={{ color: '#2d6a4f', fontWeight: 600 }}>{member.role}</p>
                    <small className="text-muted">
                      <FaClock className="me-1" />{member.experience}
                    </small>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Localizacao */}
      <section className="py-5" style={{ background: '#f0f4f0' }}>
        <div className="container">
          <div className="section-header">
            <h2><FaMapMarkerAlt className="me-2" />Localizacao</h2>
            <div className="divider"></div>
          </div>
          <div className="row g-4 align-items-center">
            <div className="col-lg-6 fade-in-left">
              <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '16px' }}>
                <h5 className="fw-bold mb-3" style={{ color: '#1b4332' }}>Informacoes</h5>
                <p className="mb-2"><strong>Endereco:</strong> Rua dos Animais, 123 - Centro</p>
                <p className="mb-2"><strong>Telefone:</strong> (11) 99999-9999</p>
                <p className="mb-2"><strong>E-mail:</strong> contato@petcare.com.br</p>
                <hr />
                <h6 className="fw-bold mb-2" style={{ color: '#1b4332' }}>Horarios</h6>
                <p className="mb-1">Segunda a Sexta: 08:00 - 18:00</p>
                <p className="mb-1">Sabado: 08:00 - 12:00</p>
                <p className="mb-3">Emergencias: 24 horas</p>
                <div className="d-flex gap-2 flex-wrap">
                  <Link to="/agendar" className="btn btn-petcare">
                    <FaCalendarCheck className="me-2" /> Agendar
                  </Link>
                  <a
                    href="https://wa.me/5511999999999"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp"
                  >
                    <FaWhatsapp className="me-2" /> WhatsApp
                  </a>
                </div>
              </div>
            </div>
            <div className="col-lg-6 fade-in-right">
              <div
                className="rounded overflow-hidden shadow-sm"
                style={{ borderRadius: '16px', height: '350px' }}
              >
                <iframe
                  title="Localizacao PetCare Veterinaria"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=-46.65%2C-23.56%2C-46.63%2C-23.54&layer=mapnik&marker=-23.55%2C-46.64"
                  style={{ width: '100%', height: '100%', border: 'none' }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <div className="text-center mt-2">
                <a
                  href="https://www.openstreetmap.org/?mlat=-23.55&mlon=-46.64#map=16/-23.55/-46.64"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="small"
                  style={{ color: '#2d6a4f' }}
                >
                  <FaMapMarkerAlt className="me-1" />
                  Ver mapa maior
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;
