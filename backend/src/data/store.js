const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const APPOINTMENTS_FILE = path.join(DATA_DIR, 'appointments.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const PAYMENTS_FILE = path.join(DATA_DIR, 'payments.json');
const MEDICAL_RECORDS_FILE = path.join(DATA_DIR, 'medical_records.json');

// Garante que o diretorio de dados existe
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJSON(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, '[]', 'utf-8');
      return [];
    }
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

module.exports = {
  // Appointments
  getAppointments: () => readJSON(APPOINTMENTS_FILE),
  saveAppointments: (data) => writeJSON(APPOINTMENTS_FILE, data),

  // Users
  getUsers: () => readJSON(USERS_FILE),
  saveUsers: (data) => writeJSON(USERS_FILE, data),

  // Payments
  getPayments: () => readJSON(PAYMENTS_FILE),
  savePayments: (data) => writeJSON(PAYMENTS_FILE, data),

  // Medical Records
  getMedicalRecords: () => readJSON(MEDICAL_RECORDS_FILE),
  saveMedicalRecords: (data) => writeJSON(MEDICAL_RECORDS_FILE, data),

  // Consultation types (static data)
  getConsultations: () => [
    {
      id: 1,
      name: 'Consulta Geral',
      price: 120.00,
      duration: '30 min',
      description: 'Avaliacao geral de saude do seu pet, incluindo exame fisico completo, verificacao de peso, temperatura, ausculta cardiaca e pulmonar. Ideal para check-ups de rotina.',
      details: [
        'Exame fisico completo',
        'Verificacao de sinais vitais',
        'Orientacoes gerais de saude',
        'Carteirinha de vacinacao atualizada'
      ],
      image: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=400&h=300&fit=crop',
      icon: '🩺'
    },
    {
      id: 2,
      name: 'Vacinacao',
      price: 85.00,
      duration: '20 min',
      description: 'Aplicacao de vacinas essenciais para caes e gatos. Proteja seu pet contra doencas graves como raiva, cinomose, parvovirose e muito mais.',
      details: [
        'Vacina V8/V10 para caes',
        'Vacina V4/V5 para gatos',
        'Vacina antirrabica',
        'Registro em carteirinha oficial'
      ],
      image: 'https://images.unsplash.com/photo-1612531386530-97c2e9e8e8a6?w=400&h=300&fit=crop',
      icon: '💉'
    },
    {
      id: 3,
      name: 'Cirurgia',
      price: 450.00,
      duration: '2-4 horas',
      description: 'Procedimentos cirurgicos realizados por veterinarios especializados com equipamentos modernos e monitoramento completo durante todo o procedimento.',
      details: [
        'Castracao (machos e femeas)',
        'Remocao de tumores',
        'Cirurgias ortopedicas',
        'Anestesia segura e monitorada',
        'Acompanhamento pos-operatorio'
      ],
      image: 'https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=400&h=300&fit=crop',
      icon: '🔪'
    },
    {
      id: 4,
      name: 'Exames Laboratoriais',
      price: 200.00,
      duration: '1 hora',
      description: 'Coleta e analise de exames de sangue, urina, fezes e outros para diagnostico preciso. Resultados rapidos e confiaveis.',
      details: [
        'Hemograma completo',
        'Bioquimico sanguineo',
        'Exame de urina',
        'Exame parasitologico de fezes',
        'Testes rapidos (FIV/FeLV, Cinomose, Parvo)'
      ],
      image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400&h=300&fit=crop',
      icon: '🔬'
    },
    {
      id: 5,
      name: 'Banho e Tosa',
      price: 65.00,
      duration: '1-2 horas',
      description: 'Servico completo de higiene e estetica para seu pet. Banho com produtos especializados, tosa na tesoura ou maquina, e cuidados especiais.',
      details: [
        'Banho com shampoo especifico',
        'Tosa higienica ou completa',
        'Corte de unhas',
        'Limpeza de ouvidos',
        'Hidratacao de pelos'
      ],
      image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=400&h=300&fit=crop',
      icon: '🛁'
    },
    {
      id: 6,
      name: 'Emergencia 24h',
      price: 250.00,
      duration: 'Variavel',
      description: 'Atendimento de urgencia e emergencia disponivel 24 horas por dia, 7 dias por semana. Para situacoes criticas que nao podem esperar.',
      details: [
        'Atendimento imediato',
        'Estabilizacao do paciente',
        'Internacao se necessario',
        'Equipe especializada em emergencias',
        'Equipamentos de suporte a vida'
      ],
      image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=300&fit=crop',
      icon: '🚑'
    },
    {
      id: 7,
      name: 'Dermatologia Veterinaria',
      price: 180.00,
      duration: '45 min',
      description: 'Diagnostico e tratamento de doencas de pele, alergias, infeccoes cutaneas e problemas dermatologicos em geral para caes e gatos.',
      details: [
        'Exame dermatologico completo',
        'Raspado de pele',
        'Teste de alergia',
        'Tratamento de dermatites',
        'Orientacao sobre cuidados com a pele'
      ],
      image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=300&fit=crop',
      icon: '🐾'
    },
    {
      id: 8,
      name: 'Odontologia Veterinaria',
      price: 220.00,
      duration: '1-2 horas',
      description: 'Cuidados completos com a saude bucal do seu pet. Limpeza dentaria, extracoes, tratamento de gengivite e orientacoes de higiene oral.',
      details: [
        'Limpeza de tartaro com ultrassom',
        'Extracao dentaria',
        'Tratamento de gengivite',
        'Aplicacao de fluor',
        'Orientacao de escovacao'
      ],
      image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400&h=300&fit=crop',
      icon: '🦷'
    }
  ]
};
