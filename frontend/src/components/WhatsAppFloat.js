import React from 'react';
import { FaWhatsapp } from 'react-icons/fa';

function WhatsAppFloat() {
  // Numero do WhatsApp da clinica (alterar conforme necessario)
  const phoneNumber = '5511999999999';
  const message = encodeURIComponent('Ola! Gostaria de mais informacoes sobre a PetCare Veterinaria.');
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <a
      href={whatsappUrl}
      className="whatsapp-float"
      target="_blank"
      rel="noopener noreferrer"
      title="Fale conosco pelo WhatsApp"
    >
      <FaWhatsapp />
    </a>
  );
}

export default WhatsAppFloat;
