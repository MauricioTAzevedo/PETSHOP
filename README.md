# PetCare Veterinaria

Sistema completo de gestao para clinica veterinaria, desenvolvido com React, Node.js/Express e API Gateway.

## Arquitetura

```
Frontend (React, porta 3000)
    |
    | Requisicoes HTTP /api/*
    v
Gateway (Express, porta 3002)
    |  - Helmet (seguranca)
    |  - CORS
    |  - Rate limiting
    |  - Autenticacao JWT
    |  - Proxy para backend
    v
Backend (Express, porta 3001)
    |  - Logica de negocio
    |  - Validacao
    |  - Auth (bcrypt + JWT)
    v
Armazenamento JSON (backend/src/data/*.json)
```

## Tecnologias

### Frontend
- React 18, React Router 6
- Bootstrap 5
- React Icons, React Toastify
- Axios

### Backend
- Express 4
- bcryptjs (hash de senhas)
- jsonwebtoken (autenticacao)
- uuid (geracao de IDs)
- dotenv (variaveis de ambiente)

### Gateway
- Express 4
- Helmet (headers de seguranca)
- express-rate-limit
- http-proxy-middleware
- jsonwebtoken, Morgan

## Instalacao

### Pre-requisitos
- Node.js 16+
- npm 8+

### Setup

```bash
# Clone o repositorio
git clone <url-do-repositorio>
cd petcare-veterinario

# Instale todas as dependencias
npm run install:all

# Configure as variaveis de ambiente
# Copie o exemplo e ajuste os valores:
cp .env.example backend/.env
cp .env.example gateway/.env
cp .env.example frontend/.env
```

### Variaveis de Ambiente

**backend/.env**
```
PORT=3001
JWT_SECRET=sua_chave_secreta_aqui
NODE_ENV=development
```

**gateway/.env**
```
GATEWAY_PORT=3002
BACKEND_URL=http://localhost:3001
JWT_SECRET=sua_chave_secreta_aqui
CORS_ORIGIN=http://localhost:3000
```

**frontend/.env**
```
REACT_APP_API_URL=http://localhost:3002
```

### Executar

```bash
# Iniciar todos os servicos (backend + gateway + frontend)
npm run dev

# Ou individualmente:
npm run start:backend
npm run start:gateway
npm run start:frontend
```

## Funcionalidades

### Area Publica (Clientes)
- Visualizar servicos disponiveis (8 tipos de consulta)
- Agendar consultas com selecao de horario
- Pagamento simulado (cartao, PIX, boleto)
- Consultar agendamentos por CPF
- Pagina Sobre com informacoes da clinica

### Area Profissional (Veterinarios)
- Login com autenticacao JWT
- Cadastro de novos profissionais (com codigo de registro)
- Dashboard com estatisticas (agendamentos, receita, pagamentos)
- Gerenciamento de agendamentos (concluir, cancelar, confirmar pagamento)
- Prontuarios medicos (diagnostico, tratamento, prescricoes, sinais vitais)
- Filtros e paginacao na tabela de agendamentos
- Envio de mensagem via WhatsApp

### Seguranca
- Senhas hasheadas com bcrypt
- Autenticacao JWT
- Rate limiting no gateway
- Headers de seguranca (Helmet)
- Validacao de CPF (algoritmo), e-mail e telefone
- Sanitizacao de inputs
- CORS configuravel
- Protecao de rotas no frontend e backend

## Credenciais de Demonstracao

```
Usuario: admin
Senha: admin123
```

Codigo de registro para novos profissionais: `PETCARE2024`

## Servicos de Consulta

| Servico | Preco | Duracao |
|---------|-------|---------|
| Consulta Geral | R$ 120,00 | 30 min |
| Vacinacao | R$ 85,00 | 20 min |
| Cirurgia | R$ 450,00 | 90 min |
| Exames Laboratoriais | R$ 200,00 | 45 min |
| Banho e Tosa | R$ 65,00 | 60 min |
| Emergencia 24h | R$ 250,00 | 40 min |
| Dermatologia | R$ 180,00 | 35 min |
| Odontologia | R$ 220,00 | 50 min |

## Estrutura do Projeto

```
petcare-veterinario/
├── package.json          # Scripts do monorepo
├── .env.example          # Exemplo de variaveis de ambiente
├── .gitignore
├── README.md
├── backend/
│   ├── .env
│   ├── package.json
│   └── src/
│       ├── server.js
│       ├── controllers/
│       │   └── mainController.js
│       ├── data/
│       │   └── store.js
│       ├── middleware/
│       └── routes/
│           └── api.js
├── gateway/
│   ├── .env
│   ├── package.json
│   └── src/
│       ├── server.js
│       └── middleware/
│           └── auth.js
└── frontend/
    ├── .env
    ├── package.json
    └── src/
        ├── App.js
        ├── index.js
        ├── assets/css/styles.css
        ├── components/
        │   ├── Navbar.js
        │   ├── Footer.js
        │   ├── WhatsAppFloat.js
        │   ├── ErrorBoundary.js
        │   └── ProtectedRoute.js
        ├── pages/
        │   ├── Home.js
        │   ├── Consultations.js
        │   ├── ConsultationDetail.js
        │   ├── Booking.js
        │   ├── Payment.js
        │   ├── Confirmation.js
        │   ├── Login.js
        │   ├── Register.js
        │   ├── Dashboard.js
        │   ├── MyAppointments.js
        │   ├── MedicalRecords.js
        │   ├── About.js
        │   └── NotFound.js
        └── services/
            └── api.js
```

## API Endpoints

### Publicos
| Metodo | Rota | Descricao |
|--------|------|-----------|
| GET | `/api/consultations` | Listar servicos |
| GET | `/api/consultations/:id` | Detalhes do servico |
| POST | `/api/appointments` | Criar agendamento |
| GET | `/api/appointments?cpf=` | Buscar agendamentos por CPF |
| GET | `/api/slots?date=` | Horarios disponiveis |
| POST | `/api/payments` | Processar pagamento |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Cadastro profissional |

### Protegidos (JWT)
| Metodo | Rota | Descricao |
|--------|------|-----------|
| GET | `/api/dashboard/stats` | Estatisticas do dashboard |
| GET | `/api/appointments` | Todos os agendamentos (filtros) |
| PUT | `/api/appointments/:id` | Atualizar agendamento |
| DELETE | `/api/appointments/:id` | Cancelar agendamento |
| POST | `/api/medical-records/:appointmentId` | Criar prontuario |
| GET | `/api/medical-records` | Listar prontuarios |
| GET | `/api/medical-records/:id` | Detalhes do prontuario |
| GET | `/api/auth/verify` | Verificar token |

## Licenca

Projeto privado - PetCare Veterinaria.
