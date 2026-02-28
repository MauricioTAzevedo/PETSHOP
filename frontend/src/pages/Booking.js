import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaUser, FaPaw, FaCalendarAlt, FaArrowRight, FaArrowLeft } from 'react-icons/fa';
import { getConsultations, getAvailableSlots, createAppointment } from '../services/api';

function Booking() {
  const { consultationId } = useParams();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [consultations, setConsultations] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    clientName: '',
    clientCpf: '',
    clientPhone: '',
    clientEmail: '',
    animalName: '',
    animalBreed: '',
    animalSpecies: 'cao',
    animalAge: '',
    consultationId: consultationId || '',
    date: '',
    time: '',
    notes: ''
  });

  useEffect(() => {
    loadConsultations();
    // eslint-disable-next-line
  }, []);

  const loadConsultations = async () => {
    try {
      const res = await getConsultations();
      setConsultations(res.data.data);
    } catch {
      toast.error('Erro ao carregar tipos de consulta');
    }
  };

  const loadSlots = async (date, consultId) => {
    if (!date) return;
    setLoadingSlots(true);
    try {
      const res = await getAvailableSlots(date, consultId || form.consultationId);
      setAvailableSlots(res.data.data.slots);
    } catch {
      toast.error('Erro ao carregar horarios disponiveis');
      setAvailableSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));

    if (name === 'date') {
      setForm(prev => ({ ...prev, time: '' }));
      loadSlots(value, form.consultationId);
    }
    if (name === 'consultationId') {
      // Ao trocar a consulta, recarregar slots com a duracao correta
      if (form.date) {
        setForm(prev => ({ ...prev, time: '' }));
        loadSlots(form.date, value);
      }
    }
  };

  const formatCpf = (value) => {
    const nums = value.replace(/\D/g, '').slice(0, 11);
    if (nums.length <= 3) return nums;
    if (nums.length <= 6) return `${nums.slice(0,3)}.${nums.slice(3)}`;
    if (nums.length <= 9) return `${nums.slice(0,3)}.${nums.slice(3,6)}.${nums.slice(6)}`;
    return `${nums.slice(0,3)}.${nums.slice(3,6)}.${nums.slice(6,9)}-${nums.slice(9)}`;
  };

  const formatPhone = (value) => {
    const nums = value.replace(/\D/g, '').slice(0, 11);
    if (nums.length <= 2) return `(${nums}`;
    if (nums.length <= 7) return `(${nums.slice(0,2)}) ${nums.slice(2)}`;
    return `(${nums.slice(0,2)}) ${nums.slice(2,7)}-${nums.slice(7)}`;
  };

  const handleCpfChange = (e) => {
    setForm(prev => ({ ...prev, clientCpf: formatCpf(e.target.value) }));
  };

  const handlePhoneChange = (e) => {
    setForm(prev => ({ ...prev, clientPhone: formatPhone(e.target.value) }));
  };

  const selectedConsultation = consultations.find(c => c.id === parseInt(form.consultationId));

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const validateStep = (stepNum) => {
    if (stepNum === 1) {
      if (!form.clientName || !form.clientCpf || !form.clientPhone) {
        toast.warning('Preencha todos os campos obrigatorios do cliente');
        return false;
      }
      if (form.clientCpf.replace(/\D/g, '').length < 11) {
        toast.warning('CPF deve ter 11 digitos');
        return false;
      }
    }
    if (stepNum === 2) {
      if (!form.animalName || !form.animalSpecies) {
        toast.warning('Preencha o nome e especie do animal');
        return false;
      }
    }
    if (stepNum === 3) {
      if (!form.consultationId || !form.date || !form.time) {
        toast.warning('Selecione a consulta, data e horario');
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep(prev => prev + 1);
    }
  };

  const prevStep = () => setStep(prev => prev - 1);

  const handleSubmit = async () => {
    if (!validateStep(3)) return;

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        consultationName: selectedConsultation?.name,
        consultationPrice: selectedConsultation?.price
      };

      const res = await createAppointment(payload);
      toast.success('Agendamento realizado com sucesso!');
      navigate(`/pagamento/${res.data.data.id}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Erro ao realizar agendamento';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="hero-section" style={{ padding: '2.5rem 0' }}>
        <div className="container">
          <h1 className="fw-bold"><FaCalendarAlt className="me-3" />Agendar Consulta</h1>
          <p>Preencha os dados abaixo para agendar uma consulta para seu pet</p>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row g-4">
            {/* Form */}
            <div className="col-lg-8">
              {/* Progress steps */}
              <div className="d-flex justify-content-center mb-4">
                {['Dados do Cliente', 'Dados do Pet', 'Consulta e Horario', 'Confirmacao'].map((label, i) => (
                  <div key={i} className="d-flex align-items-center">
                    <div
                      className="d-flex align-items-center justify-content-center rounded-circle"
                      style={{
                        width: 36, height: 36,
                        background: step > i ? '#2d6a4f' : step === i + 1 ? '#40916c' : '#e9ecef',
                        color: step >= i + 1 ? 'white' : '#6c757d',
                        fontWeight: 700, fontSize: '0.85rem'
                      }}
                    >
                      {step > i + 1 ? '✓' : i + 1}
                    </div>
                    <span className="d-none d-md-inline ms-1 me-2" style={{
                      fontSize: '0.8rem',
                      color: step === i + 1 ? '#1b4332' : '#6c757d',
                      fontWeight: step === i + 1 ? 700 : 400
                    }}>
                      {label}
                    </span>
                    {i < 3 && <div style={{ width: 30, height: 2, background: step > i + 1 ? '#2d6a4f' : '#e9ecef' }} className="me-2" />}
                  </div>
                ))}
              </div>

              <div className="booking-form fade-in-up">
                {/* Step 1 - Dados do Cliente */}
                {step === 1 && (
                  <div>
                    <h4 className="section-title"><FaUser className="me-2" />Dados do Cliente</h4>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label">Nome Completo *</label>
                        <input
                          type="text"
                          className="form-control"
                          name="clientName"
                          value={form.clientName}
                          onChange={handleChange}
                          placeholder="Seu nome completo"
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">CPF *</label>
                        <input
                          type="text"
                          className="form-control"
                          name="clientCpf"
                          value={form.clientCpf}
                          onChange={handleCpfChange}
                          placeholder="000.000.000-00"
                          maxLength={14}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Telefone / WhatsApp *</label>
                        <input
                          type="text"
                          className="form-control"
                          name="clientPhone"
                          value={form.clientPhone}
                          onChange={handlePhoneChange}
                          placeholder="(00) 00000-0000"
                          maxLength={15}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">E-mail</label>
                        <input
                          type="email"
                          className="form-control"
                          name="clientEmail"
                          value={form.clientEmail}
                          onChange={handleChange}
                          placeholder="seu@email.com"
                        />
                      </div>
                    </div>
                    <div className="d-flex justify-content-end mt-4">
                      <button className="btn btn-petcare px-4" onClick={nextStep}>
                        Proximo <FaArrowRight className="ms-2" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 2 - Dados do Pet */}
                {step === 2 && (
                  <div>
                    <h4 className="section-title"><FaPaw className="me-2" />Dados do Pet</h4>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label">Nome do Animal *</label>
                        <input
                          type="text"
                          className="form-control"
                          name="animalName"
                          value={form.animalName}
                          onChange={handleChange}
                          placeholder="Nome do seu pet"
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Especie *</label>
                        <select className="form-select" name="animalSpecies" value={form.animalSpecies} onChange={handleChange}>
                          <option value="cao">Cao</option>
                          <option value="gato">Gato</option>
                          <option value="ave">Ave</option>
                          <option value="roedor">Roedor</option>
                          <option value="reptil">Reptil</option>
                          <option value="outro">Outro</option>
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Raca</label>
                        <input
                          type="text"
                          className="form-control"
                          name="animalBreed"
                          value={form.animalBreed}
                          onChange={handleChange}
                          placeholder="Ex: Golden Retriever, SRD..."
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Idade</label>
                        <input
                          type="text"
                          className="form-control"
                          name="animalAge"
                          value={form.animalAge}
                          onChange={handleChange}
                          placeholder="Ex: 3 anos, 6 meses..."
                        />
                      </div>
                    </div>
                    <div className="d-flex justify-content-between mt-4">
                      <button className="btn btn-petcare-outline px-4" onClick={prevStep}>
                        <FaArrowLeft className="me-2" /> Voltar
                      </button>
                      <button className="btn btn-petcare px-4" onClick={nextStep}>
                        Proximo <FaArrowRight className="ms-2" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 3 - Consulta e Horario */}
                {step === 3 && (
                  <div>
                    <h4 className="section-title"><FaCalendarAlt className="me-2" />Consulta e Horario</h4>
                    <div className="row g-3">
                      <div className="col-12">
                        <label className="form-label">Tipo de Consulta *</label>
                        <select
                          className="form-select"
                          name="consultationId"
                          value={form.consultationId}
                          onChange={handleChange}
                        >
                          <option value="">Selecione uma consulta</option>
                          {consultations.map(c => (
                            <option key={c.id} value={c.id}>
                              {c.icon} {c.name} - R$ {c.price.toFixed(2)} ({c.duration})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Data *</label>
                        <input
                          type="date"
                          className="form-control"
                          name="date"
                          value={form.date}
                          onChange={handleChange}
                          min={getMinDate()}
                        />
                      </div>

                      <div className="col-12">
                        <label className="form-label">Horario Disponivel *</label>
                        {!form.date ? (
                          <p className="text-muted">Selecione uma data para ver os horarios disponiveis</p>
                        ) : loadingSlots ? (
                          <div className="d-flex align-items-center gap-2 text-muted">
                            <div className="spinner-border spinner-border-sm" />
                            Carregando horarios...
                          </div>
                        ) : availableSlots.length === 0 ? (
                          <p className="text-danger">Nenhum horario disponivel nesta data. Escolha outra data.</p>
                        ) : (
                          <div className="time-slot-grid">
                            {availableSlots.map(slot => (
                              <div
                                key={slot}
                                className={`time-slot ${form.time === slot ? 'selected' : ''}`}
                                onClick={() => setForm(prev => ({ ...prev, time: slot }))}
                              >
                                {slot}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="col-12">
                        <label className="form-label">Observacoes</label>
                        <textarea
                          className="form-control"
                          name="notes"
                          value={form.notes}
                          onChange={handleChange}
                          rows={3}
                          placeholder="Alguma informacao adicional sobre o animal ou a consulta..."
                        />
                      </div>
                    </div>
                    <div className="d-flex justify-content-between mt-4">
                      <button className="btn btn-petcare-outline px-4" onClick={prevStep}>
                        <FaArrowLeft className="me-2" /> Voltar
                      </button>
                      <button className="btn btn-petcare px-4" onClick={nextStep}>
                        Revisar <FaArrowRight className="ms-2" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 4 - Confirmacao */}
                {step === 4 && (
                  <div>
                    <h4 className="section-title">Confirme os Dados</h4>

                    <div className="row g-3 mb-4">
                      <div className="col-md-6">
                        <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                          <h6 className="fw-bold text-muted mb-2"><FaUser className="me-1" /> CLIENTE</h6>
                          <p className="mb-1"><strong>Nome:</strong> {form.clientName}</p>
                          <p className="mb-1"><strong>CPF:</strong> {form.clientCpf}</p>
                          <p className="mb-1"><strong>Telefone:</strong> {form.clientPhone}</p>
                          {form.clientEmail && <p className="mb-0"><strong>E-mail:</strong> {form.clientEmail}</p>}
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                          <h6 className="fw-bold text-muted mb-2"><FaPaw className="me-1" /> PET</h6>
                          <p className="mb-1"><strong>Nome:</strong> {form.animalName}</p>
                          <p className="mb-1"><strong>Especie:</strong> {form.animalSpecies}</p>
                          <p className="mb-1"><strong>Raca:</strong> {form.animalBreed || 'Nao informada'}</p>
                          <p className="mb-0"><strong>Idade:</strong> {form.animalAge || 'Nao informada'}</p>
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="p-3 rounded" style={{ background: '#f0f4f0' }}>
                          <h6 className="fw-bold text-muted mb-2"><FaCalendarAlt className="me-1" /> CONSULTA</h6>
                          <p className="mb-1"><strong>Tipo:</strong> {selectedConsultation?.icon} {selectedConsultation?.name}</p>
                          <p className="mb-1"><strong>Data:</strong> {form.date.split('-').reverse().join('/')}</p>
                          <p className="mb-1"><strong>Horario:</strong> {form.time}</p>
                          <p className="mb-1"><strong>Duracao:</strong> {selectedConsultation?.duration}</p>
                          <p className="mb-0 fs-5"><strong>Valor:</strong> <span className="price-tag">R$ {selectedConsultation?.price.toFixed(2)}</span></p>
                          {form.notes && <p className="mt-2 mb-0"><strong>Obs:</strong> {form.notes}</p>}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between">
                      <button className="btn btn-petcare-outline px-4" onClick={prevStep}>
                        <FaArrowLeft className="me-2" /> Voltar
                      </button>
                      <button
                        className="btn btn-petcare btn-lg px-5"
                        onClick={handleSubmit}
                        disabled={submitting}
                      >
                        {submitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" />
                            Agendando...
                          </>
                        ) : (
                          'Confirmar Agendamento'
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Summary Sidebar */}
            <div className="col-lg-4">
              <div className="booking-summary">
                <h5>Resumo do Agendamento</h5>
                {form.clientName && (
                  <div className="summary-item">
                    <span>Cliente:</span>
                    <span>{form.clientName}</span>
                  </div>
                )}
                {form.animalName && (
                  <div className="summary-item">
                    <span>Pet:</span>
                    <span>{form.animalName}</span>
                  </div>
                )}
                {selectedConsultation && (
                  <div className="summary-item">
                    <span>Consulta:</span>
                    <span>{selectedConsultation.name}</span>
                  </div>
                )}
                {form.date && (
                  <div className="summary-item">
                    <span>Data:</span>
                    <span>{form.date.split('-').reverse().join('/')}</span>
                  </div>
                )}
                {form.time && (
                  <div className="summary-item">
                    <span>Horario:</span>
                    <span>{form.time}</span>
                  </div>
                )}
                {selectedConsultation && (
                  <div className="summary-total">
                    <span>Total:</span>
                    <span>R$ {selectedConsultation.price.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Booking;
