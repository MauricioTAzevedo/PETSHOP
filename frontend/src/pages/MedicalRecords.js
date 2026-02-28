import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  FaFileMedical, FaSearch, FaPlus, FaTimes, FaUser,
  FaPaw, FaNotesMedical, FaThermometerHalf, FaWeight,
  FaPrescriptionBottleAlt, FaArrowLeft
} from 'react-icons/fa';
import { getMedicalRecords, addMedicalRecord, getAppointments } from '../services/api';

function MedicalRecords() {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchCpf, setSearchCpf] = useState('');
  const [searchAnimal, setSearchAnimal] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    appointmentId: '',
    diagnosis: '',
    treatment: '',
    prescriptions: [''],
    observations: '',
    weight: '',
    temperature: ''
  });

  const checkAuth = useCallback(() => {
    const token = localStorage.getItem('petcare_token');
    if (!token) {
      toast.error('Acesso restrito. Faca login como profissional.');
      navigate('/profissional/login');
      return false;
    }
    return true;
  }, [navigate]);

  const loadRecords = useCallback(async () => {
    if (!checkAuth()) return;
    setLoading(true);
    try {
      const params = {};
      if (searchCpf) params.cpf = searchCpf;
      if (searchAnimal) params.animalName = searchAnimal;
      const res = await getMedicalRecords(params);
      setRecords(res.data.data);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/profissional/login');
      } else {
        toast.error('Erro ao carregar prontuarios');
      }
    } finally {
      setLoading(false);
    }
  }, [checkAuth, searchCpf, searchAnimal, navigate]);

  const loadAppointments = async () => {
    try {
      const res = await getAppointments({ status: 'agendado' });
      setAppointments(res.data.data || []);
    } catch {
      setAppointments([]);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const handleOpenForm = () => {
    loadAppointments();
    setShowForm(true);
  };

  const handleAddPrescription = () => {
    setForm(prev => ({ ...prev, prescriptions: [...prev.prescriptions, ''] }));
  };

  const handleRemovePrescription = (index) => {
    setForm(prev => ({
      ...prev,
      prescriptions: prev.prescriptions.filter((_, i) => i !== index)
    }));
  };

  const handlePrescriptionChange = (index, value) => {
    setForm(prev => {
      const updated = [...prev.prescriptions];
      updated[index] = value;
      return { ...prev, prescriptions: updated };
    });
  };

  const handleSubmit = async () => {
    if (!form.appointmentId) {
      toast.warning('Selecione um agendamento');
      return;
    }
    if (!form.diagnosis) {
      toast.warning('O diagnostico e obrigatorio');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        prescriptions: form.prescriptions.filter(p => p.trim() !== ''),
        weight: form.weight ? parseFloat(form.weight) : null,
        temperature: form.temperature ? parseFloat(form.temperature) : null
      };

      await addMedicalRecord(form.appointmentId, payload);
      toast.success('Prontuario registrado com sucesso!');
      setShowForm(false);
      setForm({
        appointmentId: '',
        diagnosis: '',
        treatment: '',
        prescriptions: [''],
        observations: '',
        weight: '',
        temperature: ''
      });
      loadRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erro ao registrar prontuario');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="hero-section" style={{ padding: '2rem 0' }}>
        <div className="container">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h1 className="fw-bold"><FaFileMedical className="me-3" />Prontuarios</h1>
              <p className="mb-0">Gerencie os prontuarios medicos dos pacientes</p>
            </div>
            <button className="btn btn-light px-4" style={{ color: '#2d6a4f', fontWeight: 700 }} onClick={() => navigate('/profissional/dashboard')}>
              <FaArrowLeft className="me-2" /> Dashboard
            </button>
          </div>
        </div>
      </section>

      <section className="py-4">
        <div className="container">
          {/* Search & Actions */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <div className="row g-3 align-items-end">
                <div className="col-md-4">
                  <label className="form-label small fw-bold">Buscar por CPF</label>
                  <input
                    type="text"
                    className="form-control"
                    value={searchCpf}
                    onChange={(e) => setSearchCpf(e.target.value)}
                    placeholder="000.000.000-00"
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold">Nome do Animal</label>
                  <input
                    type="text"
                    className="form-control"
                    value={searchAnimal}
                    onChange={(e) => setSearchAnimal(e.target.value)}
                    placeholder="Nome do pet"
                  />
                </div>
                <div className="col-md-2">
                  <button className="btn btn-petcare w-100" onClick={loadRecords}>
                    <FaSearch className="me-1" /> Buscar
                  </button>
                </div>
                <div className="col-md-3">
                  <button className="btn btn-petcare-outline w-100" onClick={handleOpenForm}>
                    <FaPlus className="me-1" /> Novo Prontuario
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* New Record Form */}
          {showForm && (
            <div className="card border-0 shadow-sm mb-4 fade-in-up">
              <div className="card-header d-flex justify-content-between align-items-center" style={{ background: 'linear-gradient(135deg, #1b4332, #2d6a4f)', color: 'white', borderRadius: '12px 12px 0 0' }}>
                <h5 className="mb-0 fw-bold"><FaNotesMedical className="me-2" /> Novo Prontuario</h5>
                <button className="btn btn-sm btn-light" onClick={() => setShowForm(false)}><FaTimes /></button>
              </div>
              <div className="card-body p-4">
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label fw-bold" style={{ color: '#1b4332' }}>Agendamento *</label>
                    <select
                      className="form-select"
                      value={form.appointmentId}
                      onChange={(e) => setForm(prev => ({ ...prev, appointmentId: e.target.value }))}
                    >
                      <option value="">Selecione o agendamento</option>
                      {appointments.map(apt => (
                        <option key={apt.id} value={apt.id}>
                          {apt.date.split('-').reverse().join('/')} {apt.time} - {apt.clientName} - {apt.animalName} ({apt.consultationName})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold" style={{ color: '#1b4332' }}>
                      <FaThermometerHalf className="me-1" /> Temperatura (C)
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      value={form.temperature}
                      onChange={(e) => setForm(prev => ({ ...prev, temperature: e.target.value }))}
                      placeholder="Ex: 38.5"
                      step="0.1"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold" style={{ color: '#1b4332' }}>
                      <FaWeight className="me-1" /> Peso (kg)
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      value={form.weight}
                      onChange={(e) => setForm(prev => ({ ...prev, weight: e.target.value }))}
                      placeholder="Ex: 12.5"
                      step="0.1"
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-bold" style={{ color: '#1b4332' }}>Diagnostico *</label>
                    <textarea
                      className="form-control"
                      value={form.diagnosis}
                      onChange={(e) => setForm(prev => ({ ...prev, diagnosis: e.target.value }))}
                      rows={3}
                      placeholder="Descreva o diagnostico do paciente..."
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-bold" style={{ color: '#1b4332' }}>Tratamento</label>
                    <textarea
                      className="form-control"
                      value={form.treatment}
                      onChange={(e) => setForm(prev => ({ ...prev, treatment: e.target.value }))}
                      rows={2}
                      placeholder="Descreva o tratamento prescrito..."
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-bold" style={{ color: '#1b4332' }}>
                      <FaPrescriptionBottleAlt className="me-1" /> Prescricoes
                    </label>
                    {form.prescriptions.map((p, i) => (
                      <div key={i} className="input-group mb-2">
                        <input
                          type="text"
                          className="form-control"
                          value={p}
                          onChange={(e) => handlePrescriptionChange(i, e.target.value)}
                          placeholder={`Medicamento ${i + 1} - dosagem e frequencia`}
                        />
                        {form.prescriptions.length > 1 && (
                          <button className="btn btn-outline-danger" onClick={() => handleRemovePrescription(i)}>
                            <FaTimes />
                          </button>
                        )}
                      </div>
                    ))}
                    <button className="btn btn-sm btn-petcare-outline" onClick={handleAddPrescription}>
                      <FaPlus className="me-1" /> Adicionar Medicamento
                    </button>
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-bold" style={{ color: '#1b4332' }}>Observacoes</label>
                    <textarea
                      className="form-control"
                      value={form.observations}
                      onChange={(e) => setForm(prev => ({ ...prev, observations: e.target.value }))}
                      rows={2}
                      placeholder="Observacoes adicionais..."
                    />
                  </div>
                  <div className="col-12 d-flex justify-content-end gap-2">
                    <button className="btn btn-petcare-outline px-4" onClick={() => setShowForm(false)}>
                      Cancelar
                    </button>
                    <button className="btn btn-petcare px-4" onClick={handleSubmit} disabled={submitting}>
                      {submitting ? (
                        <><span className="spinner-border spinner-border-sm me-2" /> Salvando...</>
                      ) : (
                        <><FaFileMedical className="me-2" /> Salvar Prontuario</>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Records List */}
          {loading ? (
            <div className="loading-spinner">
              <div className="spinner-border text-success" role="status" />
              <p className="mt-3">Carregando prontuarios...</p>
            </div>
          ) : records.length === 0 ? (
            <div className="text-center py-5">
              <div style={{ fontSize: '4rem', opacity: 0.3 }}>🏥</div>
              <h4 className="text-muted mt-3">Nenhum prontuario encontrado</h4>
              <p className="text-muted">Crie um novo prontuario ou ajuste a busca</p>
            </div>
          ) : (
            <div className="row g-4">
              {records.map(record => (
                <div key={record.id} className="col-lg-6">
                  <div
                    className="card border-0 shadow-sm h-100"
                    style={{ borderRadius: '16px', cursor: 'pointer', transition: 'all 0.3s' }}
                    onClick={() => setSelectedRecord(record)}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <h5 className="fw-bold mb-1" style={{ color: '#1b4332' }}>
                            <FaPaw className="me-2" />{record.animalName}
                          </h5>
                          <small className="text-muted">
                            <FaUser className="me-1" />{record.clientCpf} | {record.date.split('-').reverse().join('/')}
                          </small>
                        </div>
                        <span className="badge-scheduled">{record.consultationName}</span>
                      </div>
                      <div className="mt-3">
                        <p className="mb-1"><strong>Diagnostico:</strong> {record.diagnosis.substring(0, 100)}{record.diagnosis.length > 100 ? '...' : ''}</p>
                        {record.treatment && (
                          <p className="mb-1 text-muted small"><strong>Tratamento:</strong> {record.treatment.substring(0, 80)}...</p>
                        )}
                        <div className="d-flex gap-3 mt-2">
                          {record.weight && (
                            <small className="text-muted"><FaWeight className="me-1" />{record.weight} kg</small>
                          )}
                          {record.temperature && (
                            <small className="text-muted"><FaThermometerHalf className="me-1" />{record.temperature}°C</small>
                          )}
                        </div>
                      </div>
                      <div className="mt-2 text-end">
                        <small className="text-muted">Dr(a). {record.veterinarian}</small>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Modal de Detalhes */}
      {selectedRecord && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={() => setSelectedRecord(null)}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content" style={{ borderRadius: '16px' }}>
              <div className="modal-header" style={{ background: 'linear-gradient(135deg, #1b4332, #2d6a4f)', color: 'white', borderRadius: '16px 16px 0 0' }}>
                <h5 className="modal-title fw-bold"><FaFileMedical className="me-2" /> Prontuario Medico</h5>
                <button className="btn-close btn-close-white" onClick={() => setSelectedRecord(null)} />
              </div>
              <div className="modal-body p-4">
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                      <h6 className="fw-bold text-muted text-uppercase small">Paciente</h6>
                      <p className="mb-1"><strong>Animal:</strong> {selectedRecord.animalName}</p>
                      <p className="mb-1"><strong>CPF Tutor:</strong> {selectedRecord.clientCpf}</p>
                      <p className="mb-0"><strong>Consulta:</strong> {selectedRecord.consultationName}</p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                      <h6 className="fw-bold text-muted text-uppercase small">Sinais Vitais</h6>
                      <p className="mb-1"><strong>Peso:</strong> {selectedRecord.weight ? `${selectedRecord.weight} kg` : 'Nao registrado'}</p>
                      <p className="mb-1"><strong>Temperatura:</strong> {selectedRecord.temperature ? `${selectedRecord.temperature}°C` : 'Nao registrada'}</p>
                      <p className="mb-0"><strong>Data:</strong> {selectedRecord.date.split('-').reverse().join('/')}</p>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="p-3 rounded" style={{ background: '#f0f4f0' }}>
                      <h6 className="fw-bold text-muted text-uppercase small">Diagnostico</h6>
                      <p className="mb-0">{selectedRecord.diagnosis}</p>
                    </div>
                  </div>
                  {selectedRecord.treatment && (
                    <div className="col-12">
                      <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                        <h6 className="fw-bold text-muted text-uppercase small">Tratamento</h6>
                        <p className="mb-0">{selectedRecord.treatment}</p>
                      </div>
                    </div>
                  )}
                  {selectedRecord.prescriptions && selectedRecord.prescriptions.length > 0 && (
                    <div className="col-12">
                      <div className="p-3 rounded" style={{ background: '#fff3cd', border: '1px solid #ffc107' }}>
                        <h6 className="fw-bold text-muted text-uppercase small"><FaPrescriptionBottleAlt className="me-1" /> Prescricoes</h6>
                        <ul className="mb-0">
                          {selectedRecord.prescriptions.map((p, i) => (
                            <li key={i}>{p}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                  {selectedRecord.observations && (
                    <div className="col-12">
                      <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                        <h6 className="fw-bold text-muted text-uppercase small">Observacoes</h6>
                        <p className="mb-0">{selectedRecord.observations}</p>
                      </div>
                    </div>
                  )}
                  <div className="col-12">
                    <small className="text-muted">
                      <strong>Veterinario(a):</strong> {selectedRecord.veterinarian} |{' '}
                      <strong>Registrado em:</strong> {new Date(selectedRecord.createdAt).toLocaleString('pt-BR')}
                    </small>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setSelectedRecord(null)}>Fechar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MedicalRecords;
