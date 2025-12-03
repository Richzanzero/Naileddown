# Naileddown - Contract Management Platform

A modern contract management platform connecting trades (contractors/tradespeople) with customers/homeowners. Built with Next.js, Express, Prisma, and PostgreSQL.

![Naileddown](https://via.placeholder.com/800x400/0b1120/e97316?text=Naileddown)

## Features

- 🔐 **Authentication** - JWT-based auth with registration for Trades and Clients
- 📝 **Contract Builder** - Step-by-step contract creation wizard
- ✍️ **Digital Signatures** - Legally binding electronic signatures
- 💰 **Payment Milestones** - Track payment schedules and milestones
- 🔧 **Defect Management** - Log and track defects during the defects period
- 👥 **Connections** - Build and manage client relationships
- 📋 **Job Board** - Browse and quote on job postings
- 🔔 **Notifications** - Real-time notifications for contract events

## Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Auth**: JWT (jsonwebtoken)
- **File Upload**: Multer
- **Language**: TypeScript

### Frontend
- **Framework**: Next.js 14 (App Router)
- **UI**: Tailwind CSS
- **State**: Zustand
- **Forms**: React Hook Form
- **HTTP Client**: Axios
- **Animations**: Framer Motion
- **Language**: TypeScript

## Prerequisites

- Node.js 18 or higher
- npm or yarn
- PostgreSQL database (provided DigitalOcean instance)

## Quick Start

### 1. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

The backend environment file is already configured at `backend/env.local`.

Rename it to `.env`:
```bash
cd backend
mv env.local .env
```

### 3. Set Up Database

```bash
cd backend

# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed with demo data
npm run db:seed
```

### 4. Start Development Servers

In separate terminals:

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## Demo Accounts

After seeding, you can use these accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@naileddown.co.uk | admin123 |
| Trade | trade@naileddown.co.uk | trade123 |
| Customer | customer@naileddown.co.uk | customer123 |

## Project Structure

```
naileddown/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   └── seed.ts            # Seed data
│   ├── src/
│   │   ├── index.ts           # Express app entry
│   │   ├── lib/
│   │   │   └── prisma.ts      # Prisma client
│   │   ├── middleware/
│   │   │   └── auth.ts        # Auth middleware
│   │   └── routes/
│   │       ├── auth.ts        # Authentication routes
│   │       ├── users.ts       # User management
│   │       ├── contracts.ts   # Contract CRUD
│   │       ├── classifieds.ts # Job board
│   │       ├── connections.ts # User connections
│   │       ├── defects.ts     # Defect management
│   │       ├── notifications.ts
│   │       ├── transactions.ts
│   │       ├── templates.ts   # Work templates
│   │       └── uploads.ts     # File uploads
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/        # Auth pages (login, register)
│   │   │   ├── (dashboard)/   # Protected pages
│   │   │   │   ├── dashboard/
│   │   │   │   ├── contracts/
│   │   │   │   ├── connections/
│   │   │   │   ├── classifieds/
│   │   │   │   ├── notifications/
│   │   │   │   ├── transactions/
│   │   │   │   └── settings/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx       # Landing page
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   └── DashboardLayout.tsx
│   │   └── lib/
│   │       ├── api.ts         # API client
│   │       └── store.ts       # Zustand stores
│   ├── package.json
│   ├── tailwind.config.js
│   └── tsconfig.json
│
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Get current user

### Contracts
- `GET /api/contracts` - List contracts
- `POST /api/contracts` - Create contract
- `GET /api/contracts/:id` - Get contract
- `PUT /api/contracts/:id/name` - Update name
- `POST /api/contracts/:id/details` - Update work details
- `POST /api/contracts/:id/payments` - Update payments
- `PUT /api/contracts/:id/submit` - Submit to customer
- `POST /api/contracts/:id/sign` - Sign contract
- `PUT /api/contracts/:id/complete` - Mark complete

### Users
- `GET /api/users/:id` - Get user
- `PUT /api/users/:id` - Update user
- `PUT /api/users/:id/trade` - Update trade profile
- `PUT /api/users/:id/password` - Change password
- `GET /api/users/:id/addresses` - Get addresses

### Connections
- `GET /api/connections` - List connections
- `POST /api/connections` - Create connection
- `PUT /api/connections/:id/accept` - Accept connection
- `DELETE /api/connections/:id` - Remove connection

### Classifieds (Job Board)
- `GET /api/classifieds` - List all jobs
- `GET /api/classifieds/my` - My job postings
- `POST /api/classifieds` - Create job posting
- `POST /api/classifieds/:id/quote` - Submit quote

### Defects
- `GET /api/defects/job/:jobUuid` - List job defects
- `POST /api/defects` - Create defect
- `POST /api/defects/:id/reply` - Reply to defect
- `PUT /api/defects/:id/status` - Update status

## Contract Lifecycle

```
Draft → Sent for Review → Client Signed → Trade Signed → Live → Complete
                ↓
            Rejected → Updated → Re-sent
                                    ↓
                              Terminated
```

## Database Schema

The complete database schema includes:

- **Users** - Authentication and profile data
- **Trades** - Trade/contractor profiles
- **Owners** - Customer/homeowner profiles
- **Jobs** - Contract/job entities
- **Payments** - Payment schedules
- **ChangeRequests** - Contract variations
- **Defects** - Defect/snag reports
- **Classifieds** - Job postings
- **Connections** - User relationships
- **Signatures** - Digital signatures
- **Notifications** - User notifications
- **And more...**

See `backend/prisma/schema.prisma` for the complete schema.

## Environment Variables

### Backend (.env)

```env
DATABASE_URL=           # PostgreSQL connection string
JWT_SECRET=             # JWT signing secret
JWT_REFRESH_SECRET=     # Refresh token secret
PORT=3001               # Server port
FRONTEND_URL=           # Frontend URL for CORS

# Optional integrations
STRIPE_SECRET_KEY=      # Stripe payments
OPENAI_API_KEY=         # AI features
MAILCHIMP_API_KEY=      # Email
```

## Scripts

### Backend

```bash
npm run dev           # Start dev server
npm run build         # Build for production
npm run start         # Start production server
npm run db:generate   # Generate Prisma client
npm run db:push       # Push schema to DB
npm run db:migrate    # Run migrations
npm run db:studio     # Open Prisma Studio
npm run db:seed       # Seed demo data
```

### Frontend

```bash
npm run dev           # Start dev server
npm run build         # Build for production
npm run start         # Start production server
npm run lint          # Run linter
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details.

---

Built with ❤️ for UK Trades & Contractors

