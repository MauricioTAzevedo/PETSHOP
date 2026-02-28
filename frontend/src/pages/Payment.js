import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaCreditCard, FaQrcode, FaMoneyBillWave, FaLock, FaArrowLeft } from 'react-icons/fa';
import { getAppointmentById, processPayment } from '../services/api';

function Payment() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [cardForm, setCardForm] = useState({
    cardNumber: '',
    cardName: '',
    cardExpiry: '',
    cardCvv: ''
  });

  useEffect(() => {
    loadAppointment();
    // eslint-disable-next-line
  }, [appointmentId]);

  const loadAppointment = async () => {
    try {
      const res = await getAppointmentById(appointmentId);
      setAppointment(res.data.data);
      if (res.data.data.paymentStatus === 'pago') {
        toast.info('Este agendamento ja foi pago!');
        navigate(`/confirmacao/${appointmentId}`);
      }
    } catch {
      toast.error('Agendamento nao encontrado');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const formatCardNumber = (value) => {
    const nums = value.replace(/\D/g, '').slice(0, 16);
    return nums.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (value) => {
    const nums = value.replace(/\D/g, '').slice(0, 4);
    if (nums.length <= 2) return nums;
    return `${nums.slice(0, 2)}/${nums.slice(2)}`;
  };

  const handleCardChange = (e) => {
    const { name, value } = e.target;
    if (name === 'cardNumber') {
      setCardForm(prev => ({ ...prev, cardNumber: formatCardNumber(value) }));
    } else if (name === 'cardExpiry') {
      setCardForm(prev => ({ ...prev, cardExpiry: formatExpiry(value) }));
    } else if (name === 'cardCvv') {
      setCardForm(prev => ({ ...prev, cardCvv: value.replace(/\D/g, '').slice(0, 4) }));
    } else {
      setCardForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handlePayment = async () => {
    if (!paymentMethod) {
      toast.warning('Selecione um metodo de pagamento');
      return;
    }

    if (paymentMethod === 'cartao') {
      if (!cardForm.cardNumber || !cardForm.cardName || !cardForm.cardExpiry || !cardForm.cardCvv) {
        toast.warning('Preencha todos os dados do cartao');
        return;
      }
    }

    setProcessing(true);
    try {
      await processPayment({
        appointmentId,
        method: paymentMethod,
        ...cardForm
      });
      toast.success('Pagamento realizado com sucesso!');
      navigate(`/confirmacao/${appointmentId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erro ao processar pagamento');
    } finally {
      setProcessing(false);
    }
  };

  const handlePayLater = () => {
    toast.info('Voce podera realizar o pagamento na clinica');
    navigate(`/confirmacao/${appointmentId}`);
  };

  if (loading) {
    return (
      <div className="loading-spinner" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-success" role="status" />
        <p className="mt-3">Carregando dados do pagamento...</p>
      </div>
    );
  }

  if (!appointment) return null;

  const pixCode = `00020126580014br.gov.bcb.pix0136petcare-${appointmentId.slice(0, 8)}5204000053039865802BR5925PETCARE VETERINARIA6009SAO PAULO62070503***6304`;

  return (
    <div>
      <section className="hero-section" style={{ padding: '2.5rem 0' }}>
        <div className="container">
          <h1 className="fw-bold"><FaLock className="me-3" />Pagamento Seguro</h1>
          <p>Realize o pagamento da sua consulta de forma rapida e segura</p>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-8">
              <div className="payment-section">
                <h4 className="fw-bold mb-4" style={{ color: '#1b4332' }}>Escolha a forma de pagamento</h4>

                {/* Payment Methods */}
                <div className="row g-3 mb-4">
                  {[
                    { id: 'cartao', icon: <FaCreditCard size={32} />, label: 'Cartao de Credito/Debito' },
                    { id: 'pix', icon: <FaQrcode size={32} />, label: 'PIX' },
                    { id: 'boleto', icon: <FaMoneyBillWave size={32} />, label: 'Boleto Bancario' }
                  ].map(method => (
                    <div key={method.id} className="col-md-4">
                      <div
                        className={`payment-method-card ${paymentMethod === method.id ? 'selected' : ''}`}
                        onClick={() => setPaymentMethod(method.id)}
                      >
                        <div className="method-icon" style={{ color: paymentMethod === method.id ? '#2d6a4f' : '#6c757d' }}>
                          {method.icon}
                        </div>
                        <div className="fw-bold small">{method.label}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Card Form */}
                {paymentMethod === 'cartao' && (
                  <div className="fade-in-up">
                    <h5 className="fw-bold mb-3">Dados do Cartao</h5>
                    <div className="row g-3">
                      <div className="col-12">
                        <label className="form-label">Numero do Cartao</label>
                        <input
                          type="text"
                          className="form-control"
                          name="cardNumber"
                          value={cardForm.cardNumber}
                          onChange={handleCardChange}
                          placeholder="0000 0000 0000 0000"
                          maxLength={19}
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label">Nome no Cartao</label>
                        <input
                          type="text"
                          className="form-control"
                          name="cardName"
                          value={cardForm.cardName}
                          onChange={handleCardChange}
                          placeholder="NOME COMO ESTA NO CARTAO"
                          style={{ textTransform: 'uppercase' }}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Validade</label>
                        <input
                          type="text"
                          className="form-control"
                          name="cardExpiry"
                          value={cardForm.cardExpiry}
                          onChange={handleCardChange}
                          placeholder="MM/AA"
                          maxLength={5}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">CVV</label>
                        <input
                          type="text"
                          className="form-control"
                          name="cardCvv"
                          value={cardForm.cardCvv}
                          onChange={handleCardChange}
                          placeholder="000"
                          maxLength={4}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* PIX */}
                {paymentMethod === 'pix' && (
                  <div className="fade-in-up">
                    <div className="pix-area">
                      <h5 className="fw-bold mb-3">Pagamento via PIX</h5>
                      <div style={{ fontSize: '6rem' }}>📱</div>
                      <p className="text-muted mt-2">Copie o codigo PIX abaixo e cole no seu aplicativo bancario:</p>
                      <div className="pix-code">{pixCode}</div>
                      <button
                        className="btn btn-petcare-outline btn-sm"
                        onClick={() => {
                          navigator.clipboard.writeText(pixCode);
                          toast.success('Codigo PIX copiado!');
                        }}
                      >
                        Copiar Codigo PIX
                      </button>
                    </div>
                  </div>
                )}

                {/* Boleto */}
                {paymentMethod === 'boleto' && (
                  <div className="fade-in-up">
                    <div className="pix-area">
                      <h5 className="fw-bold mb-3">Boleto Bancario</h5>
                      <div style={{ fontSize: '4rem' }}>📄</div>
                      <p className="text-muted mt-2">
                        O boleto sera gerado apos a confirmacao e enviado para seu e-mail.
                        O pagamento pode levar ate 3 dias uteis para ser compensado.
                      </p>
                    </div>
                  </div>
                )}

                {/* Buttons */}
                <div className="d-flex justify-content-between mt-4 flex-wrap gap-2">
                  <button className="btn btn-petcare-outline px-4" onClick={() => navigate(-1)}>
                    <FaArrowLeft className="me-2" /> Voltar
                  </button>
                  <div className="d-flex gap-2">
                    <button className="btn btn-outline-secondary px-4" onClick={handlePayLater}>
                      Pagar na Clinica
                    </button>
                    <button
                      className="btn btn-petcare btn-lg px-5"
                      onClick={handlePayment}
                      disabled={!paymentMethod || processing}
                    >
                      {processing ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Processando...
                        </>
                      ) : (
                        <>
                          <FaLock className="me-2" />
                          Pagar R$ {appointment.consultationPrice.toFixed(2)}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="col-lg-4">
              <div className="booking-summary">
                <h5>Resumo</h5>
                <div className="summary-item">
                  <span>Consulta:</span>
                  <span>{appointment.consultationName}</span>
                </div>
                <div className="summary-item">
                  <span>Pet:</span>
                  <span>{appointment.animalName}</span>
                </div>
                <div className="summary-item">
                  <span>Data:</span>
                  <span>{appointment.date.split('-').reverse().join('/')}</span>
                </div>
                <div className="summary-item">
                  <span>Horario:</span>
                  <span>{appointment.time}</span>
                </div>
                <div className="summary-total">
                  <span>Total:</span>
                  <span>R$ {appointment.consultationPrice.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-3 p-3 rounded" style={{ background: '#f0f4f0' }}>
                <small className="d-flex align-items-start gap-2 text-muted">
                  <FaLock style={{ marginTop: 2, flexShrink: 0 }} />
                  Seus dados de pagamento sao protegidos com criptografia e nao sao armazenados em nossos servidores.
                </small>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Payment;
