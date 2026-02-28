import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  FaCalendarAlt, FaMoneyBillWave, FaClock, FaBan,
  FaChartLine, FaSearch, FaFilter, FaCheckCircle,
  FaTimesCircle, FaWhatsapp, FaEye, FaFileMedical,
  FaChevronLeft, FaChevronRight
} from 'react-icons/fa';
import { getDashboardStats, getAppointments, updateAppointment, cancelAppointment } from '../services/api';

function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [searchCpf, setSearchCpf] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const pageSize = 10;

  const checkAuth = useCallback(() => {
    const token = localStorage.getItem('petcare_token');
    if (!token) {
      toast.error('Acesso restrito. Faca login como profissional.');
      navigate('/profissional/login');
      return false;
    }
    return true;
  }, [navigate]);

  const loadData = useCallback(async () => {
    if (!checkAuth()) return;
    setLoading(true);
    try {
      const [statsRes, appointmentsRes] = await Promise.all([
        getDashboardStats(),
        getAppointments({ status: filterStatus, date: filterDate, cpf: searchCpf, page: currentPage, limit: pageSize })
      ]);
      setStats(statsRes.data.data);
      setAppointments(appointmentsRes.data.data);
      if (appointmentsRes.data.pagination) {
        setPagination(appointmentsRes.data.pagination);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('petcare_token');
        localStorage.removeItem('petcare_user');
        navigate('/profissional/login');
      } else {
        toast.error('Erro ao carregar dados');
      }
    } finally {
      setLoading(false);
    }
  }, [checkAuth, filterStatus, filterDate, searchCpf, currentPage, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleMarkCompleted = async (id) => {
    try {
      await updateAppointment(id, { status: 'concluido' });
      toast.success('Consulta marcada como concluida!');
      loadData();
    } catch {
      toast.error('Erro ao atualizar agendamento');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Tem certeza que deseja cancelar este agendamento?')) return;
    try {
      await cancelAppointment(id);
      toast.success('Agendamento cancelado');
      loadData();
    } catch {
      toast.error('Erro ao cancelar agendamento');
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await updateAppointment(id, { paymentStatus: 'pago', paymentMethod: 'presencial', paymentDate: new Date().toISOString() });
      toast.success('Pagamento confirmado!');
      loadData();
    } catch {
      toast.error('Erro ao confirmar pagamento');
    }
  };

  if (loading && !stats) {
    return (
      <div className="loading-spinner" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-success" role="status" />
        <p className="mt-3">Carregando dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      <section className="hero-section" style={{ padding: '2rem 0' }}>
        <div className="container">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h1 className="fw-bold"><FaChartLine className="me-3" />Dashboard Profissional</h1>
              <p className="mb-0">Gerencie agendamentos, pagamentos e clientes</p>
            </div>
            <button
              className="btn btn-light px-4"
              style={{ color: '#2d6a4f', fontWeight: 700 }}
              onClick={() => navigate('/profissional/prontuarios')}
            >
              <FaFileMedical className="me-2" /> Prontuarios
            </button>
          </div>
        </div>
      </section>

      <section className="py-4">
        <div className="container">
          {/* Stats Cards */}
          {stats && (
            <div className="row g-3 mb-4">
              {[
                { icon: <FaCalendarAlt size={28} />, value: stats.totalAppointments, label: 'Total Agendamentos', color: '#2d6a4f' },
                { icon: <FaClock size={28} />, value: stats.todayAppointments, label: 'Hoje', color: '#0077b6' },
                { icon: <FaMoneyBillWave size={28} />, value: `R$ ${stats.totalRevenue.toFixed(2)}`, label: 'Receita Total', color: '#2d6a4f' },
                { icon: <FaCheckCircle size={28} />, value: stats.completedPayments, label: 'Pagos', color: '#40916c' },
                { icon: <FaClock size={28} />, value: stats.pendingPayments, label: 'Pagamento Pendente', color: '#f4a261' },
                { icon: <FaBan size={28} />, value: stats.cancelledAppointments, label: 'Cancelados', color: '#e76f51' }
              ].map((stat, i) => (
                <div key={i} className="col-lg-2 col-md-4 col-6">
                  <div className="stat-card text-center">
                    <div className="stat-icon mb-2" style={{ color: stat.color }}>{stat.icon}</div>
                    <div className="stat-value" style={{ color: stat.color, fontSize: '1.5rem' }}>{stat.value}</div>
                    <div className="stat-label">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Filters */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <h5 className="fw-bold mb-3"><FaFilter className="me-2" />Filtros</h5>
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label small fw-bold">Status</label>
                  <select className="form-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                    <option value="">Todos</option>
                    <option value="agendado">Agendado</option>
                    <option value="concluido">Concluido</option>
                    <option value="cancelado">Cancelado</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold">Data</label>
                  <input type="date" className="form-control" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-bold">Buscar por CPF</label>
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      value={searchCpf}
                      onChange={(e) => setSearchCpf(e.target.value)}
                      placeholder="000.000.000-00"
                    />
                    <button className="btn btn-petcare" onClick={loadData}>
                      <FaSearch />
                    </button>
                  </div>
                </div>
                <div className="col-md-2 d-flex align-items-end">
                  <button
                    className="btn btn-petcare-outline w-100"
                    onClick={() => { setFilterStatus(''); setFilterDate(''); setSearchCpf(''); setCurrentPage(1); }}
                  >
                    Limpar
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Appointments Table */}
          <div className="card border-0 shadow-sm">
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table appointments-table mb-0">
                  <thead>
                    <tr>
                      <th>Data/Hora</th>
                      <th>Cliente</th>
                      <th>CPF</th>
                      <th>Pet</th>
                      <th>Raca</th>
                      <th>Consulta</th>
                      <th>Valor</th>
                      <th>Pagamento</th>
                      <th>Status</th>
                      <th>Acoes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.length === 0 ? (
                      <tr>
                        <td colSpan="10" className="text-center py-4 text-muted">
                          Nenhum agendamento encontrado
                        </td>
                      </tr>
                    ) : (
                      appointments.map((apt) => (
                        <tr key={apt.id}>
                          <td>
                            <div className="fw-bold">{apt.date.split('-').reverse().join('/')}</div>
                            <small className="text-muted">{apt.time}</small>
                          </td>
                          <td>
                            <div className="fw-bold">{apt.clientName}</div>
                            <small className="text-muted">{apt.clientPhone}</small>
                          </td>
                          <td><small>{apt.clientCpf}</small></td>
                          <td>
                            <div>{apt.animalName}</div>
                            <small className="text-muted">{apt.animalSpecies}</small>
                          </td>
                          <td><small>{apt.animalBreed}</small></td>
                          <td><small className="fw-bold">{apt.consultationName}</small></td>
                          <td className="fw-bold">R$ {apt.consultationPrice.toFixed(2)}</td>
                          <td>
                            <span className={apt.paymentStatus === 'pago' ? 'badge-paid' : 'badge-pending'}>
                              {apt.paymentStatus === 'pago' ? 'Pago' : 'Pendente'}
                            </span>
                          </td>
                          <td>
                            <span className={
                              apt.status === 'agendado' ? 'badge-scheduled' :
                              apt.status === 'concluido' ? 'badge-paid' : 'badge-cancelled'
                            }>
                              {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                            </span>
                          </td>
                          <td>
                            <div className="d-flex gap-1 flex-wrap">
                              <button
                                className="btn btn-sm btn-outline-primary"
                                title="Detalhes"
                                onClick={() => setSelectedAppointment(apt)}
                              >
                                <FaEye />
                              </button>
                              {apt.status === 'agendado' && (
                                <>
                                  <button
                                    className="btn btn-sm btn-outline-success"
                                    title="Marcar como concluido"
                                    onClick={() => handleMarkCompleted(apt.id)}
                                  >
                                    <FaCheckCircle />
                                  </button>
                                  <button
                                    className="btn btn-sm btn-outline-danger"
                                    title="Cancelar"
                                    onClick={() => handleCancel(apt.id)}
                                  >
                                    <FaTimesCircle />
                                  </button>
                                </>
                              )}
                              {apt.paymentStatus === 'pendente' && apt.status !== 'cancelado' && (
                                <button
                                  className="btn btn-sm btn-outline-warning"
                                  title="Confirmar pagamento"
                                  onClick={() => handleMarkPaid(apt.id)}
                                >
                                  <FaMoneyBillWave />
                                </button>
                              )}
                              <a
                                href={`https://wa.me/55${apt.clientPhone.replace(/\D/g, '')}?text=Ola ${apt.clientName}! Sua consulta de ${apt.consultationName} esta confirmada para ${apt.date.split('-').reverse().join('/')} as ${apt.time}. PetCare Veterinaria.`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-sm btn-outline-success"
                                title="WhatsApp"
                              >
                                <FaWhatsapp />
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <small className="text-muted">
                Mostrando {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} de {pagination.total} agendamentos
              </small>
              <div className="d-flex gap-2 align-items-center">
                <button
                  className="btn btn-sm btn-petcare-outline"
                  disabled={pagination.page <= 1}
                  onClick={() => setCurrentPage(prev => prev - 1)}
                >
                  <FaChevronLeft />
                </button>
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                  .filter(p => Math.abs(p - pagination.page) <= 2 || p === 1 || p === pagination.totalPages)
                  .map((p, i, arr) => {
                    const showEllipsis = i > 0 && p - arr[i - 1] > 1;
                    return (
                      <React.Fragment key={p}>
                        {showEllipsis && <span className="text-muted px-1">...</span>}
                        <button
                          className={`btn btn-sm ${p === pagination.page ? 'btn-petcare' : 'btn-petcare-outline'}`}
                          onClick={() => setCurrentPage(p)}
                        >
                          {p}
                        </button>
                      </React.Fragment>
                    );
                  })}
                <button
                  className="btn btn-sm btn-petcare-outline"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setCurrentPage(prev => prev + 1)}
                >
                  <FaChevronRight />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Modal de Detalhes */}
      {selectedAppointment && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={() => setSelectedAppointment(null)}>
          <div className="modal-dialog modal-lg modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content" style={{ borderRadius: '16px' }}>
              <div className="modal-header" style={{ background: 'linear-gradient(135deg, #1b4332, #2d6a4f)', color: 'white', borderRadius: '16px 16px 0 0' }}>
                <h5 className="modal-title fw-bold">Detalhes do Agendamento</h5>
                <button className="btn-close btn-close-white" onClick={() => setSelectedAppointment(null)} />
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <h6 className="fw-bold text-muted text-uppercase small">Cliente</h6>
                    <p className="mb-1"><strong>Nome:</strong> {selectedAppointment.clientName}</p>
                    <p className="mb-1"><strong>CPF:</strong> {selectedAppointment.clientCpf}</p>
                    <p className="mb-1"><strong>Telefone:</strong> {selectedAppointment.clientPhone}</p>
                    <p className="mb-0"><strong>E-mail:</strong> {selectedAppointment.clientEmail || 'Nao informado'}</p>
                  </div>
                  <div className="col-md-6">
                    <h6 className="fw-bold text-muted text-uppercase small">Pet</h6>
                    <p className="mb-1"><strong>Nome:</strong> {selectedAppointment.animalName}</p>
                    <p className="mb-1"><strong>Especie:</strong> {selectedAppointment.animalSpecies}</p>
                    <p className="mb-1"><strong>Raca:</strong> {selectedAppointment.animalBreed}</p>
                    <p className="mb-0"><strong>Idade:</strong> {selectedAppointment.animalAge}</p>
                  </div>
                  <div className="col-12">
                    <hr />
                    <h6 className="fw-bold text-muted text-uppercase small">Consulta</h6>
                    <div className="row">
                      <div className="col-sm-6">
                        <p className="mb-1"><strong>Tipo:</strong> {selectedAppointment.consultationName}</p>
                        <p className="mb-1"><strong>Data:</strong> {selectedAppointment.date.split('-').reverse().join('/')}</p>
                        <p className="mb-1"><strong>Horario:</strong> {selectedAppointment.time}</p>
                      </div>
                      <div className="col-sm-6">
                        <p className="mb-1"><strong>Valor:</strong> R$ {selectedAppointment.consultationPrice.toFixed(2)}</p>
                        <p className="mb-1"><strong>Pagamento:</strong>{' '}
                          <span className={selectedAppointment.paymentStatus === 'pago' ? 'badge-paid' : 'badge-pending'}>
                            {selectedAppointment.paymentStatus === 'pago' ? 'Pago' : 'Pendente'}
                          </span>
                        </p>
                        <p className="mb-1"><strong>Status:</strong>{' '}
                          <span className={
                            selectedAppointment.status === 'agendado' ? 'badge-scheduled' :
                            selectedAppointment.status === 'concluido' ? 'badge-paid' : 'badge-cancelled'
                          }>
                            {selectedAppointment.status}
                          </span>
                        </p>
                      </div>
                    </div>
                    {selectedAppointment.notes && (
                      <p className="mt-2 mb-0"><strong>Observacoes:</strong> {selectedAppointment.notes}</p>
                    )}
                  </div>
                  <div className="col-12">
                    <small className="text-muted">
                      <strong>ID:</strong> {selectedAppointment.id}<br />
                      <strong>Criado em:</strong> {new Date(selectedAppointment.createdAt).toLocaleString('pt-BR')}
                    </small>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setSelectedAppointment(null)}>Fechar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
