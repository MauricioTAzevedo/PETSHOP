const express = require('express');
const router = express.Router();
const controller = require('../controllers/mainController');
const { authMiddleware, optionalAuth } = require('../middleware/auth');

// Consultas (publico)
router.get('/consultations', controller.getConsultations);
router.get('/consultations/:id', controller.getConsultationById);

// Agendamentos
router.post('/appointments', controller.createAppointment); // publico - cliente agenda
router.get('/appointments', optionalAuth, controller.getAppointments); // opcional - filtra por CPF ou listagem admin
router.get('/appointments/:id', controller.getAppointmentById); // publico - cliente consulta pelo ID
router.put('/appointments/:id', authMiddleware, controller.updateAppointment); // protegido - apenas profissional
router.delete('/appointments/:id', authMiddleware, controller.cancelAppointment); // protegido - apenas profissional

// Horarios disponiveis (publico)
router.get('/slots', controller.getAvailableSlots);

// Pagamentos
router.post('/payments', controller.processPayment); // publico - cliente paga
router.get('/payments', authMiddleware, controller.getPayments); // protegido - apenas profissional

// Autenticacao (publico)
router.post('/auth/login', controller.login);
router.post('/auth/register', controller.register);
router.get('/auth/verify', controller.verifyToken);

// Dashboard (protegido)
router.get('/dashboard/stats', authMiddleware, controller.getDashboardStats);

// Prontuarios / Medical Records
router.post('/medical-records/:appointmentId', authMiddleware, controller.addMedicalRecord); // protegido
router.get('/medical-records', optionalAuth, controller.getMedicalRecords); // opcional - CPF publico, listagem completa protegida
router.get('/medical-records/:id', optionalAuth, controller.getMedicalRecordById);

module.exports = router;
