# MediChain Backend API

A secure, scalable backend for the MediChain prescription security platform built with Node.js, Express, and PostgreSQL.

## 🚀 Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **AI-Powered Extraction**: Gemini AI integration for prescription data extraction
- **Blockchain Integration**: Ethereum/Polygon smart contract for hash anchoring
- **File Management**: S3 integration for secure prescription storage
- **Queue System**: Redis + BullMQ for async job processing
- **Real-time Verification**: Instant prescription authenticity verification
- **Offline Sync**: Support for offline-first operations

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Cache/Queue**: Redis + BullMQ
- **Authentication**: JWT + bcrypt
- **Validation**: Zod
- **AI**: Google Gemini API
- **Blockchain**: Ethers.js
- **Storage**: AWS S3
- **Testing**: Jest + Supertest

## 📋 Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- AWS S3 bucket
- Ethereum/Polygon wallet with testnet ETH

## 🚀 Quick Start

### 1. Clone and Install
```bash
cd backend
npm install
```

### 2. Environment Setup
```bash
cp env.example .env
# Edit .env with your actual values
```

### 3. Database Setup
```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Start Development Server
```bash
npm run dev
```

The API will be available at `http://localhost:4000`

## 📁 Project Structure

```
src/
├── app.js                 # Express app configuration
├── server.js             # Server bootstrap
├── config/               # Configuration files
├── routes/               # API route definitions
├── controllers/          # Business logic handlers
├── services/             # Core business services
├── middleware/           # Custom middleware
├── models/               # Database models (Prisma)
├── jobs/                 # Queue job definitions
├── utils/                # Utility functions
└── tests/                # Test files
```

## 🔐 API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh access token

### Prescriptions
- `POST /prescriptions/upload` - Upload prescription (pharmacist)
- `POST /prescriptions/generate` - Generate prescription (doctor)
- `GET /prescriptions/:id` - Get prescription details
- `GET /prescriptions` - List prescriptions

### Verification
- `GET /verify?hash=<sha256>` - Verify prescription hash

### AI Services
- `POST /ai/extract/:prescriptionId` - Extract data from prescription

### Blockchain
- `GET /blockchain/tx/:txHash` - Get transaction status

## 🗄️ Database Schema

### Core Tables
- `User` - User accounts and profiles
- `DoctorProfile` - Doctor verification data
- `Pharmacy` - Pharmacy information
- `Prescription` - Prescription records
- `VerificationEvent` - Verification logs

## 🔒 Security Features

- JWT authentication with refresh tokens
- Role-based access control (RBAC)
- Rate limiting and CORS protection
- Input validation with Zod
- Secure password hashing with bcrypt
- Helmet.js security headers

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run specific test file
npm test -- auth.test.js
```

## 🚀 Deployment

### Docker
```bash
docker-compose up -d
```

### Environment Variables
Ensure all required environment variables are set in production:
- Database connection strings
- JWT secrets
- API keys
- Blockchain configuration
- S3 credentials

## 📊 Monitoring

- Structured logging with Pino
- Request logging with Morgan
- Error tracking (optional: Sentry)
- Health check endpoint: `GET /health`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## 🔄 API Versioning

Current API version: v1
Base URL: `/api/v1`

---

Built with ❤️ by the MediChain Team
