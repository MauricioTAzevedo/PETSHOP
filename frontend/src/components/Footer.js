import React from 'react';
import { FaPaw, FaPhone, FaEnvelope, FaMapMarkerAlt, FaInstagram, FaFacebook } from 'react-icons/fa';

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="row">
          <div className="col-lg-4 mb-4">
            <h5><FaPaw className="me-2" />PetCare Veterinaria</h5>
            <p className="mb-3">
              Cuidamos do seu pet com amor e dedicacao. Profissionais qualificados
              e equipamentos modernos para garantir a saude e o bem-estar do seu melhor amigo.
            </p>
            <div className="social-icons">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                <FaInstagram />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                <FaFacebook />
              </a>
            </div>
          </div>
          <div className="col-lg-4 mb-4">
            <h5>Horario de Funcionamento</h5>
            <p className="mb-1">Segunda a Sexta: 08:00 - 18:00</p>
            <p className="mb-1">Sabado: 08:00 - 12:00</p>
            <p className="mb-1">Emergencias: 24 horas</p>
          </div>
          <div className="col-lg-4 mb-4">
            <h5>Contato</h5>
            <p className="mb-2">
              <FaPhone className="me-2" />(11) 99999-9999
            </p>
            <p className="mb-2">
              <FaEnvelope className="me-2" />contato@petcare.com.br
            </p>
            <p className="mb-2">
              <FaMapMarkerAlt className="me-2" />Rua dos Animais, 123 - Centro
            </p>
          </div>
        </div>
        <hr style={{ borderColor: 'rgba(255,255,255,0.2)' }} />
        <div className="text-center">
          <small>&copy; {new Date().getFullYear()} PetCare Veterinaria. Todos os direitos reservados.</small>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
