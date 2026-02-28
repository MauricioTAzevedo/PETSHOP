import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaSearch, FaCalendarAlt, FaMoneyBillWave, FaTimesCircle } from 'react-icons/fa';
import { getAppointments } from '../services/api';

function MyAppointments() {
  const [cpf, setCpf] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const formatCpf = (value) => {
    const nums = value.replace(/\D/g, '').slice(0, 11);
    if (nums.length <= 3) return nums;
    if (nums.length <= 6) return `${nums.slice(0,3)}.${nums.slice(3)}`;
    if (nums.length <= 9) return `${nums.slice(0,3)}.${nums.slice(3,6)}.${nums.slice(6)}`;
    return `${nums.slice(0,3)}.${nums.slice(3,6)}.${nums.slice(6,9)}-${nums.slice(9)}`;
  };

  const handleSearch = async () => {
    if (cpf.replace(/\D/g, '').length < 11) {
      toast.warning('Digite um CPF valido com 11 digitos');
      return;
    }
    setLoading(true);
    setSearched(true);
    try {
      const res = await getAppointments({ cpf });
      setAppointments(res.data.data);
      if (res.data.data.length === 0) {
        toast.info('Nenhum agendamento encontrado para este CPF');
      }
    } catch {
      toast.error('Erro ao buscar agendamentos');
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (apt) => {
    if (apt.status === 'cancelado') return <span className="badge-cancelled">Cancelado</span>;
    if (apt.status === 'concluido') return <span className="badge-paid">Concluido</span>;
    return <span className="badge-scheduled">Agendado</span>;
  };

  return (
    <div>
      <section className="hero-section" style={{ padding: '2.5rem 0' }}>
        <div className="container">
          <h1 className="fw-bold"><FaCalendarAlt className="me-3" />Meus Agendamentos</h1>
          <p>Consulte seus agendamentos pelo CPF</p>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          {/* Search */}
          <div className="row justify-content-center mb-5">
            <div className="col-lg-6">
              <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '16px' }}>
                <h5 className="fw-bold mb-3 text-center" style={{ color: '#1b4332' }}>
                  Digite seu CPF para consultar
                </h5>
                <div className="input-group input-group-lg">
                  <input
                    type="text"
                    className="form-control"
                    value={cpf}
                    onChange={(e) => setCpf(formatCpf(e.target.value))}
                    placeholder="000.000.000-00"
                    maxLength={14}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    style={{ borderRadius: '10px 0 0 10px', border: '2px solid #e9ecef' }}
                  />
                  <button className="btn btn-petcare" onClick={handleSearch} disabled={loading}>
                    {loading ? (
                      <span className="spinner-border spinner-border-sm" />
                    ) : (
                      <><FaSearch className="me-2" /> Buscar</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          {searched && (
            <div>
              {appointments.length === 0 ? (
                <div className="text-center py-5">
                  <div style={{ fontSize: '4rem', opacity: 0.3 }}>📋</div>
                  <h4 className="text-muted mt-3">Nenhum agendamento encontrado</h4>
                  <p className="text-muted">Verifique o CPF digitado ou agende uma consulta</p>
                  <Link to="/agendar" className="btn btn-petcare mt-2">Agendar Consulta</Link>
                </div>
              ) : (
                <div className="row g-4">
                  {appointments.map((apt) => (
                    <div key={apt.id} className="col-lg-6">
                      <div className="card border-0 shadow-sm h-100" style={{ borderRadius: '16px' }}>
                        <div className="card-body">
                          <div className="d-flex justify-content-between align-items-start mb-3">
                            <div>
                              <h5 className="fw-bold mb-1" style={{ color: '#1b4332' }}>{apt.consultationName}</h5>
                              <span className="text-muted small">
                                {apt.date.split('-').reverse().join('/')} as {apt.time}
                              </span>
                            </div>
                            {getStatusBadge(apt)}
                          </div>

                          <div className="row mb-3">
                            <div className="col-6">
                              <small className="text-muted d-block">Pet</small>
                              <span className="fw-bold">{apt.animalName}</span>
                              <small className="text-muted d-block">{apt.animalBreed} ({apt.animalSpecies})</small>
                            </div>
                            <div className="col-6 text-end">
                              <small className="text-muted d-block">Valor</small>
                              <span className="price-tag">R$ {apt.consultationPrice.toFixed(2)}</span>
                            </div>
                          </div>

                          <div className="d-flex justify-content-between align-items-center">
                            <div>
                              <small className="text-muted">Pagamento: </small>
                              <span className={apt.paymentStatus === 'pago' ? 'badge-paid' : 'badge-pending'}>
                                {apt.paymentStatus === 'pago' ? 'Pago' : 'Pendente'}
                              </span>
                            </div>
                            <div className="d-flex gap-2">
                              {apt.paymentStatus !== 'pago' && apt.status !== 'cancelado' && (
                                <Link to={`/pagamento/${apt.id}`} className="btn btn-sm btn-petcare">
                                  <FaMoneyBillWave className="me-1" /> Pagar
                                </Link>
                              )}
                              <Link to={`/confirmacao/${apt.id}`} className="btn btn-sm btn-petcare-outline">
                                Detalhes
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!searched && (
            <div className="text-center py-5">
              <div style={{ fontSize: '6rem', opacity: 0.2 }}>🔍</div>
              <p className="text-muted mt-3 fs-5">
                Digite seu CPF acima para consultar seus agendamentos
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default MyAppointments;
