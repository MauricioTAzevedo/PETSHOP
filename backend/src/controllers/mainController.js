const store = require('../data/store');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'petcare_secret_key_2024';

// ==================== VALIDACAO ====================
function validateCpf(cpf) {
  const cleaned = cpf.replace(/\D/g, '');
  if (cleaned.length !== 11) return false;
  if (/^(\d)\1+$/.test(cleaned)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleaned.charAt(i)) * (10 - i);
  }
  let remainder = 11 - (sum % 11);
  if (remainder >= 10) remainder = 0;
  if (remainder !== parseInt(cleaned.charAt(9))) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleaned.charAt(i)) * (11 - i);
  }
  remainder = 11 - (sum % 11);
  if (remainder >= 10) remainder = 0;
  if (remainder !== parseInt(cleaned.charAt(10))) return false;

  return true;
}

function validateEmail(email) {
  if (!email) return true; // optional field
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function validatePhone(phone) {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length >= 10 && cleaned.length <= 11;
}

function sanitizeString(str) {
  if (!str) return '';
  return str.trim().replace(/<[^>]*>/g, '');
}

// ==================== CONSULTAS ====================
exports.getConsultations = (req, res) => {
  const consultations = store.getConsultations();
  res.json({ success: true, data: consultations });
};

exports.getConsultationById = (req, res) => {
  const consultations = store.getConsultations();
  const consultation = consultations.find(c => c.id === parseInt(req.params.id));
  if (!consultation) {
    return res.status(404).json({ success: false, message: 'Consulta nao encontrada' });
  }
  res.json({ success: true, data: consultation });
};

// ==================== AGENDAMENTOS ====================
exports.createAppointment = (req, res) => {
  const {
    clientName, clientCpf, clientPhone, clientEmail,
    animalName, animalBreed, animalSpecies, animalAge,
    consultationId, consultationName, consultationPrice,
    date, time, notes
  } = req.body;

  // Validacoes basicas
  if (!clientName || !clientCpf || !clientPhone || !animalName || !consultationId || !date || !time) {
    return res.status(400).json({
      success: false,
      message: 'Preencha todos os campos obrigatorios'
    });
  }

  // Validacao de CPF
  if (!validateCpf(clientCpf)) {
    return res.status(400).json({
      success: false,
      message: 'CPF invalido. Verifique os digitos informados.'
    });
  }

  // Validacao de telefone
  if (!validatePhone(clientPhone)) {
    return res.status(400).json({
      success: false,
      message: 'Telefone invalido. Informe um numero com DDD.'
    });
  }

  // Validacao de email
  if (!validateEmail(clientEmail)) {
    return res.status(400).json({
      success: false,
      message: 'E-mail invalido.'
    });
  }

  // Validacao de data (nao pode ser no passado)
  const appointmentDate = new Date(`${date}T${time}`);
  if (appointmentDate < new Date()) {
    return res.status(400).json({
      success: false,
      message: 'Nao e possivel agendar para uma data/horario passado.'
    });
  }

  const appointments = store.getAppointments();

  // Determinar duracao da consulta selecionada
  const consultations = store.getConsultations();
  const consultation = consultations.find(c => c.id === parseInt(consultationId) || c.name === consultationName);
  const consultDuration = consultation ? consultation.duration : '30 min';
  const dayOfWeek = new Date(date + 'T12:00:00').getDay();
  const allSlots = getAllSlotsForDay(dayOfWeek);
  const slotsNeeded = parseDurationToSlots(consultDuration);

  // Calcular quais slots este agendamento precisa ocupar
  const requestedSlots = getOccupiedSlots(time, consultDuration, allSlots);
  if (requestedSlots.length < slotsNeeded) {
    return res.status(400).json({
      success: false,
      message: `Este procedimento requer ${slotsNeeded} horarios consecutivos (${consultDuration}). Nao ha espaco suficiente a partir deste horario.`
    });
  }

  // Calcular todos os slots ja ocupados no dia (considerando duracao de cada agendamento existente)
  const dayAppointments = appointments.filter(a => a.date === date && a.status !== 'cancelado');
  const bookedSet = new Set();
  dayAppointments.forEach(a => {
    const existingConsult = consultations.find(c => c.id === a.consultationId || c.name === a.consultationName);
    const dur = existingConsult ? existingConsult.duration : '30 min';
    const occupied = getOccupiedSlots(a.time, dur, allSlots);
    occupied.forEach(s => bookedSet.add(s));
  });

  // Verificar conflito: algum dos slots necessarios ja esta ocupado?
  const conflictSlot = requestedSlots.find(s => bookedSet.has(s));
  if (conflictSlot) {
    return res.status(409).json({
      success: false,
      message: slotsNeeded > 1
        ? `Este procedimento requer ${slotsNeeded} horarios consecutivos (${consultDuration}). O horario ${conflictSlot} ja esta ocupado.`
        : 'Este horario ja esta ocupado. Escolha outro horario.'
    });
  }

  const newAppointment = {
    id: uuidv4(),
    clientName: sanitizeString(clientName),
    clientCpf: clientCpf.replace(/\D/g, '').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4'),
    clientPhone: sanitizeString(clientPhone),
    clientEmail: sanitizeString(clientEmail) || '',
    animalName: sanitizeString(animalName),
    animalBreed: sanitizeString(animalBreed) || 'Nao informada',
    animalSpecies: sanitizeString(animalSpecies) || 'Nao informado',
    animalAge: sanitizeString(animalAge) || 'Nao informada',
    consultationId,
    consultationName: sanitizeString(consultationName),
    consultationPrice,
    date,
    time,
    notes: sanitizeString(notes) || '',
    paymentStatus: 'pendente',
    paymentMethod: null,
    paymentDate: null,
    status: 'agendado',
    createdAt: new Date().toISOString()
  };

  appointments.push(newAppointment);
  store.saveAppointments(appointments);

  res.status(201).json({
    success: true,
    message: 'Agendamento realizado com sucesso!',
    data: newAppointment
  });
};

exports.getAppointments = (req, res) => {
  const appointments = store.getAppointments();
  const { status, date, cpf, page = 1, limit = 20 } = req.query;

  let filtered = [...appointments];

  if (status) {
    filtered = filtered.filter(a => a.status === status);
  }
  if (date) {
    filtered = filtered.filter(a => a.date === date);
  }
  if (cpf) {
    const cleanCpf = cpf.replace(/\D/g, '');
    filtered = filtered.filter(a => a.clientCpf.replace(/\D/g, '') === cleanCpf);
  }

  // Ordenar por data e hora (mais recentes primeiro)
  filtered.sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.time}`);
    const dateB = new Date(`${b.date}T${b.time}`);
    return dateB - dateA;
  });

  // Paginacao
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const total = filtered.length;
  const totalPages = Math.ceil(total / limitNum);
  const startIndex = (pageNum - 1) * limitNum;
  const paginated = filtered.slice(startIndex, startIndex + limitNum);

  res.json({
    success: true,
    data: paginated,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages
    }
  });
};

exports.getAppointmentById = (req, res) => {
  const appointments = store.getAppointments();
  const appointment = appointments.find(a => a.id === req.params.id);
  if (!appointment) {
    return res.status(404).json({ success: false, message: 'Agendamento nao encontrado' });
  }
  res.json({ success: true, data: appointment });
};

exports.updateAppointment = (req, res) => {
  const appointments = store.getAppointments();
  const index = appointments.findIndex(a => a.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Agendamento nao encontrado' });
  }

  // Sanitizar campos atualizados
  const updates = { ...req.body };
  delete updates.id; // Proteger o ID
  delete updates.createdAt; // Proteger data de criacao

  if (updates.notes) updates.notes = sanitizeString(updates.notes);
  if (updates.clientName) updates.clientName = sanitizeString(updates.clientName);

  appointments[index] = { ...appointments[index], ...updates };
  store.saveAppointments(appointments);

  res.json({
    success: true,
    message: 'Agendamento atualizado com sucesso!',
    data: appointments[index]
  });
};

exports.cancelAppointment = (req, res) => {
  const appointments = store.getAppointments();
  const index = appointments.findIndex(a => a.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Agendamento nao encontrado' });
  }

  if (appointments[index].status === 'cancelado') {
    return res.status(400).json({ success: false, message: 'Agendamento ja esta cancelado' });
  }

  appointments[index].status = 'cancelado';
  appointments[index].cancelledAt = new Date().toISOString();
  store.saveAppointments(appointments);

  res.json({
    success: true,
    message: 'Agendamento cancelado com sucesso!',
    data: appointments[index]
  });
};

// ==================== PAGAMENTOS ====================
exports.processPayment = (req, res) => {
  const { appointmentId, method, cardNumber, cardName, cardExpiry, cardCvv, pixKey } = req.body;

  if (!appointmentId || !method) {
    return res.status(400).json({
      success: false,
      message: 'Dados de pagamento incompletos'
    });
  }

  const validMethods = ['cartao', 'pix', 'boleto'];
  if (!validMethods.includes(method)) {
    return res.status(400).json({
      success: false,
      message: 'Metodo de pagamento invalido'
    });
  }

  // Validacao de cartao
  if (method === 'cartao') {
    if (!cardNumber || !cardName || !cardExpiry || !cardCvv) {
      return res.status(400).json({
        success: false,
        message: 'Preencha todos os dados do cartao'
      });
    }
    const cleanCardNum = cardNumber.replace(/\D/g, '');
    if (cleanCardNum.length < 13 || cleanCardNum.length > 19) {
      return res.status(400).json({
        success: false,
        message: 'Numero do cartao invalido'
      });
    }
  }

  const appointments = store.getAppointments();
  const index = appointments.findIndex(a => a.id === appointmentId);

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Agendamento nao encontrado' });
  }

  if (appointments[index].paymentStatus === 'pago') {
    return res.status(400).json({ success: false, message: 'Pagamento ja foi realizado' });
  }

  if (appointments[index].status === 'cancelado') {
    return res.status(400).json({ success: false, message: 'Nao e possivel pagar um agendamento cancelado' });
  }

  // Simular processamento de pagamento
  const payment = {
    id: uuidv4(),
    appointmentId,
    amount: appointments[index].consultationPrice,
    method,
    status: 'aprovado',
    transactionCode: `PET${Date.now()}`,
    processedAt: new Date().toISOString()
  };

  // Atualizar status do agendamento
  appointments[index].paymentStatus = 'pago';
  appointments[index].paymentMethod = method;
  appointments[index].paymentDate = new Date().toISOString();
  store.saveAppointments(appointments);

  // Salvar pagamento
  const payments = store.getPayments();
  payments.push(payment);
  store.savePayments(payments);

  res.json({
    success: true,
    message: 'Pagamento processado com sucesso!',
    data: {
      payment,
      appointment: appointments[index]
    }
  });
};

exports.getPayments = (req, res) => {
  const payments = store.getPayments();
  res.json({ success: true, data: payments });
};

// ==================== AUTENTICACAO (Profissional) ====================
// Inicializar usuario admin com hash bcrypt se nao existir
const initializeAdmin = async () => {
  const users = store.getUsers();
  if (users.length === 0) {
    const hashedPassword = await bcrypt.hash('admin123', 12);
    users.push({
      id: uuidv4(),
      username: 'admin',
      password: hashedPassword,
      name: 'Administrador',
      role: 'profissional',
      createdAt: new Date().toISOString()
    });
    store.saveUsers(users);
    console.log('[BACKEND] Usuario admin criado com senha hash bcrypt');
  }
};
initializeAdmin();

exports.login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: 'Informe usuario e senha'
    });
  }

  const users = store.getUsers();
  const user = users.find(u => u.username === username);

  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Credenciais invalidas'
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: 'Credenciais invalidas'
    });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '8h' }
  );

  res.json({
    success: true,
    message: 'Login realizado com sucesso!',
    data: { token, username: user.username, name: user.name, role: user.role }
  });
};

exports.verifyToken = (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ success: false, message: 'Token nao fornecido' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    res.json({ success: true, data: decoded });
  } catch {
    res.status(401).json({ success: false, message: 'Token invalido ou expirado' });
  }
};

// ==================== REGISTRO DE PROFISSIONAL ====================
exports.register = async (req, res) => {
  const { username, password, name, registrationCode } = req.body;

  // Codigo de registro para criar novos profissionais (seguranca simples)
  const REGISTRATION_CODE = process.env.REGISTRATION_CODE || 'PETCARE2024';

  if (registrationCode !== REGISTRATION_CODE) {
    return res.status(403).json({
      success: false,
      message: 'Codigo de registro invalido'
    });
  }

  if (!username || !password || !name) {
    return res.status(400).json({
      success: false,
      message: 'Preencha todos os campos obrigatorios'
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'A senha deve ter pelo menos 6 caracteres'
    });
  }

  const users = store.getUsers();
  const existingUser = users.find(u => u.username === username);
  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: 'Usuario ja existe'
    });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const newUser = {
    id: uuidv4(),
    username: sanitizeString(username),
    password: hashedPassword,
    name: sanitizeString(name),
    role: 'profissional',
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  store.saveUsers(users);

  res.status(201).json({
    success: true,
    message: 'Profissional cadastrado com sucesso!',
    data: { username: newUser.username, name: newUser.name, role: newUser.role }
  });
};

// ==================== HORARIOS DISPONIVEIS ====================

// Retorna todos os slots do dia (segunda a sexta ou sabado)
function getAllSlotsForDay(dayOfWeek) {
  if (dayOfWeek === 6) {
    return ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30'];
  }
  return [
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
    '11:00', '11:30', '13:00', '13:30', '14:00', '14:30',
    '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'
  ];
}

// Converte duracao textual em numero de slots de 30 min
// Ex: '30 min' -> 1, '1 hora' -> 2, '2-4 horas' -> 4 (usa limite inferior)
function parseDurationToSlots(durationStr) {
  if (!durationStr) return 1;
  const str = durationStr.toLowerCase().trim();

  // 'Variavel' — nao da pra prever, assume 1 slot
  if (str === 'variavel') return 1;

  // Tenta extrair minutos: '30 min', '45 min', '20 min'
  const minMatch = str.match(/^(\d+)\s*min/);
  if (minMatch) {
    return Math.ceil(parseInt(minMatch[1]) / 30);
  }

  // Tenta extrair horas: '1 hora', '2-4 horas', '1-2 horas'
  const hourRangeMatch = str.match(/^(\d+)\s*[-–]\s*(\d+)\s*hora/);
  if (hourRangeMatch) {
    const minHours = parseInt(hourRangeMatch[1]);
    return minHours * 2; // cada hora = 2 slots de 30 min
  }

  const hourMatch = str.match(/^(\d+)\s*hora/);
  if (hourMatch) {
    return parseInt(hourMatch[1]) * 2;
  }

  return 1;
}

// Retorna os slots que um agendamento ocupa, dado seu horario inicial e duracao
function getOccupiedSlots(startTime, durationStr, allSlots) {
  const slotsNeeded = parseDurationToSlots(durationStr);
  const startIdx = allSlots.indexOf(startTime);
  if (startIdx === -1) return [startTime];

  const occupied = [];
  for (let i = 0; i < slotsNeeded && (startIdx + i) < allSlots.length; i++) {
    occupied.push(allSlots[startIdx + i]);
  }
  return occupied;
}

exports.getAvailableSlots = (req, res) => {
  const { date, consultationId } = req.query;

  if (!date) {
    return res.status(400).json({ success: false, message: 'Data e obrigatoria' });
  }

  const dayOfWeek = new Date(date + 'T12:00:00').getDay();
  
  if (dayOfWeek === 0) {
    return res.json({ success: true, data: { date, slots: [], booked: [], message: 'Nao realizamos agendamentos aos domingos. Para emergencias, entre em contato.' } });
  }

  const allSlots = getAllSlotsForDay(dayOfWeek);

  const appointments = store.getAppointments();
  const dayAppointments = appointments.filter(a => a.date === date && a.status !== 'cancelado');

  // Calcula quais slots estao ocupados considerando duracao de cada agendamento existente
  const bookedSet = new Set();
  const consultations = store.getConsultations();
  dayAppointments.forEach(a => {
    const consultation = consultations.find(c => c.id === a.consultationId || c.name === a.consultationName);
    const duration = consultation ? consultation.duration : '30 min';
    const occupied = getOccupiedSlots(a.time, duration, allSlots);
    occupied.forEach(s => bookedSet.add(s));
  });

  const bookedSlots = Array.from(bookedSet);

  // Se consultationId foi informado, filtra slots que comportam a duracao completa
  let slotsNeeded = 1;
  if (consultationId) {
    const consultation = consultations.find(c => c.id === parseInt(consultationId));
    if (consultation) {
      slotsNeeded = parseDurationToSlots(consultation.duration);
    }
  }

  const available = allSlots.filter(slot => {
    const startIdx = allSlots.indexOf(slot);
    // Verifica se todos os slots consecutivos necessarios estao livres
    for (let i = 0; i < slotsNeeded; i++) {
      const checkIdx = startIdx + i;
      if (checkIdx >= allSlots.length) return false; // nao cabe no dia
      if (bookedSet.has(allSlots[checkIdx])) return false; // slot ocupado
    }
    return true;
  });

  res.json({ success: true, data: { date, slots: available, booked: bookedSlots, slotsNeeded } });
};

// ==================== DASHBOARD STATS ====================
exports.getDashboardStats = (req, res) => {
  const appointments = store.getAppointments();
  const payments = store.getPayments();

  const today = new Date().toISOString().split('T')[0];

  // Stats do mes atual
  const currentMonth = today.substring(0, 7); // YYYY-MM
  const monthAppointments = appointments.filter(a => a.date.startsWith(currentMonth));
  const monthPayments = payments.filter(p => p.processedAt.startsWith(currentMonth));

  const stats = {
    totalAppointments: appointments.length,
    todayAppointments: appointments.filter(a => a.date === today).length,
    monthAppointments: monthAppointments.length,
    pendingPayments: appointments.filter(a => a.paymentStatus === 'pendente' && a.status !== 'cancelado').length,
    completedPayments: appointments.filter(a => a.paymentStatus === 'pago').length,
    cancelledAppointments: appointments.filter(a => a.status === 'cancelado').length,
    completedAppointments: appointments.filter(a => a.status === 'concluido').length,
    totalRevenue: payments.reduce((sum, p) => sum + p.amount, 0),
    monthRevenue: monthPayments.reduce((sum, p) => sum + p.amount, 0),
    todayRevenue: payments
      .filter(p => p.processedAt.startsWith(today))
      .reduce((sum, p) => sum + p.amount, 0),
    upcomingAppointments: appointments
      .filter(a => a.date >= today && a.status === 'agendado')
      .sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`))
      .slice(0, 10),
    // Top consultas
    topConsultations: getTopConsultations(appointments),
    // Receita por metodo de pagamento
    revenueByMethod: getRevenueByMethod(payments)
  };

  res.json({ success: true, data: stats });
};

function getTopConsultations(appointments) {
  const counts = {};
  appointments
    .filter(a => a.status !== 'cancelado')
    .forEach(a => {
      counts[a.consultationName] = (counts[a.consultationName] || 0) + 1;
    });
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
}

function getRevenueByMethod(payments) {
  const methods = {};
  payments.forEach(p => {
    methods[p.method] = (methods[p.method] || 0) + p.amount;
  });
  return methods;
}

// ==================== PRONTUARIOS / MEDICAL RECORDS ====================
exports.addMedicalRecord = (req, res) => {
  const { appointmentId } = req.params;
  const { diagnosis, treatment, prescriptions, observations, weight, temperature } = req.body;

  if (!diagnosis) {
    return res.status(400).json({
      success: false,
      message: 'O diagnostico e obrigatorio'
    });
  }

  const appointments = store.getAppointments();
  const appointment = appointments.find(a => a.id === appointmentId);
  if (!appointment) {
    return res.status(404).json({ success: false, message: 'Agendamento nao encontrado' });
  }

  const records = store.getMedicalRecords();
  const record = {
    id: uuidv4(),
    appointmentId,
    clientCpf: appointment.clientCpf,
    animalName: appointment.animalName,
    consultationName: appointment.consultationName,
    date: appointment.date,
    diagnosis: sanitizeString(diagnosis),
    treatment: sanitizeString(treatment) || '',
    prescriptions: (prescriptions || []).map(p => sanitizeString(p)),
    observations: sanitizeString(observations) || '',
    weight: weight || null,
    temperature: temperature || null,
    veterinarian: req.user?.username || 'admin',
    createdAt: new Date().toISOString()
  };

  records.push(record);
  store.saveMedicalRecords(records);

  res.status(201).json({
    success: true,
    message: 'Prontuario registrado com sucesso!',
    data: record
  });
};

exports.getMedicalRecords = (req, res) => {
  const records = store.getMedicalRecords();
  const { cpf, animalName } = req.query;

  let filtered = [...records];
  if (cpf) {
    const cleanCpf = cpf.replace(/\D/g, '');
    filtered = filtered.filter(r => r.clientCpf.replace(/\D/g, '') === cleanCpf);
  }
  if (animalName) {
    filtered = filtered.filter(r => r.animalName.toLowerCase().includes(animalName.toLowerCase()));
  }

  // Mais recentes primeiro
  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({ success: true, data: filtered });
};

exports.getMedicalRecordById = (req, res) => {
  const records = store.getMedicalRecords();
  const record = records.find(r => r.id === req.params.id);
  if (!record) {
    return res.status(404).json({ success: false, message: 'Prontuario nao encontrado' });
  }
  res.json({ success: true, data: record });
};
