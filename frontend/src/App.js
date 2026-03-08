import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppFloat from './components/WhatsAppFloat';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Consultations from './pages/Consultations';
import ConsultationDetail from './pages/ConsultationDetail';
import Booking from './pages/Booking';
import Payment from './pages/Payment';
import Confirmation from './pages/Confirmation';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MyAppointments from './pages/MyAppointments';
import MedicalRecords from './pages/MedicalRecords';
import About from './pages/About';
import NotFound from './pages/NotFound';

function App() {
  const basename = process.env.PUBLIC_URL || '';

  return (
    <Router basename={basename}>
      <ErrorBoundary>
        <div className="d-flex flex-column min-vh-100">
          <Navbar />
          <main className="flex-grow-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/consultas" element={<Consultations />} />
              <Route path="/consultas/:id" element={<ConsultationDetail />} />
              <Route path="/agendar" element={<Booking />} />
              <Route path="/agendar/:consultationId" element={<Booking />} />
              <Route path="/pagamento/:appointmentId" element={<Payment />} />
              <Route path="/confirmacao/:appointmentId" element={<Confirmation />} />
              <Route path="/meus-agendamentos" element={<MyAppointments />} />
              <Route path="/sobre" element={<About />} />
              <Route path="/profissional/login" element={<Login />} />
              <Route path="/profissional/cadastro" element={<Register />} />
              <Route
                path="/profissional/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profissional/prontuarios"
                element={
                  <ProtectedRoute>
                    <MedicalRecords />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
          <WhatsAppFloat />
          <ToastContainer
            position="top-right"
            autoClose={4000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
          />
        </div>
      </ErrorBoundary>
    </Router>
  );
}

export default App;
