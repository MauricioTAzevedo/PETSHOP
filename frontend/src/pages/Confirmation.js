import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaCheckCircle, FaCalendarAlt, FaWhatsapp, FaHome, FaFileAlt } from 'react-icons/fa';
import { getAppointmentById } from '../services/api';

function Confirmation() {
  const { appointmentId } = useParams();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAppointment();
    // eslint-disable-next-line
  }, [appointmentId]);

  const loadAppointment = async () => {
    try {
      const res = await getAppointmentById(appointmentId);
      setAppointment(res.data.data);
    } catch {
      setAppointment(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-success" role="status" />
        <p className="mt-3">Carregando confirmacao...</p>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="container py-5 text-center">
        <h2>Agendamento nao encontrado</h2>
        <Link to="/" className="btn btn-petcare mt-3">Voltar ao Inicio</Link>
      </div>
    );
  }

  return (
    <div>
      <section className="py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="confirmation-card fade-in-up">
                <div className="success-icon mb-3">
                  <FaCheckCircle />
                </div>
                <h2 className="fw-bold mb-2" style={{ color: '#1b4332' }}>
                  Agendamento Confirmado!
                </h2>
                <p className="text-muted mb-4 fs-5">
                  Seu agendamento foi realizado com sucesso. Confira os detalhes abaixo.
                </p>

                <div className="row g-3 text-start mb-4">
                  <div className="col-md-6">
                    <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                      <h6 className="fw-bold text-muted small text-uppercase">Dados do Cliente</h6>
                      <p className="mb-1"><strong>Nome:</strong> {appointment.clientName}</p>
                      <p className="mb-1"><strong>CPF:</strong> {appointment.clientCpf}</p>
                      <p className="mb-0"><strong>Contato:</strong> {appointment.clientPhone}</p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                      <h6 className="fw-bold text-muted small text-uppercase">Dados do Pet</h6>
                      <p className="mb-1"><strong>Nome:</strong> {appointment.animalName}</p>
                      <p className="mb-1"><strong>Raca:</strong> {appointment.animalBreed}</p>
                      <p className="mb-0"><strong>Especie:</strong> {appointment.animalSpecies}</p>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="p-3 rounded" style={{ background: '#f0f4f0' }}>
                      <h6 className="fw-bold text-muted small text-uppercase">Detalhes da Consulta</h6>
                      <div className="row">
                        <div className="col-sm-6">
                          <p className="mb-1"><strong>Consulta:</strong> {appointment.consultationName}</p>
                          <p className="mb-1"><strong>Data:</strong> {appointment.date.split('-').reverse().join('/')}</p>
                          <p className="mb-1"><strong>Horario:</strong> {appointment.time}</p>
                        </div>
                        <div className="col-sm-6">
                          <p className="mb-1">
                            <strong>Valor:</strong>{' '}
                            <span className="price-tag">R$ {appointment.consultationPrice.toFixed(2)}</span>
                          </p>
                          <p className="mb-1">
                            <strong>Pagamento:</strong>{' '}
                            <span className={appointment.paymentStatus === 'pago' ? 'badge-paid' : 'badge-pending'}>
                              {appointment.paymentStatus === 'pago' ? 'Pago' : 'Pendente'}
                            </span>
                          </p>
                          {appointment.paymentMethod && (
                            <p className="mb-0"><strong>Metodo:</strong> {appointment.paymentMethod.toUpperCase()}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded mb-4" style={{ background: '#fff3cd', border: '1px solid #ffc107' }}>
                  <p className="mb-0 small">
                    <strong>Codigo do agendamento:</strong> {appointment.id}
                    <br />
                    Guarde este codigo para consultar seu agendamento. Apresente-o no dia da consulta.
                  </p>
                </div>

                {appointment.paymentStatus !== 'pago' && (
                  <div className="mb-4">
                    <Link to={`/pagamento/${appointment.id}`} className="btn btn-petcare btn-lg px-5">
                      <FaFileAlt className="me-2" /> Realizar Pagamento
                    </Link>
                  </div>
                )}

                <div className="d-flex gap-3 justify-content-center flex-wrap">
                  <Link to="/" className="btn btn-petcare-outline px-4">
                    <FaHome className="me-2" /> Voltar ao Inicio
                  </Link>
                  <Link to="/meus-agendamentos" className="btn btn-petcare px-4">
                    <FaCalendarAlt className="me-2" /> Meus Agendamentos
                  </Link>
                  <a
                    href={`https://wa.me/5511999999999?text=Ola! Acabei de agendar uma consulta (${appointment.consultationName}) para o dia ${appointment.date.split('-').reverse().join('/')} as ${appointment.time}. Codigo: ${appointment.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp px-4"
                  >
                    <FaWhatsapp className="me-2" /> Confirmar via WhatsApp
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

export default Confirmation;
