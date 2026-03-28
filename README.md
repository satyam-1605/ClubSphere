# ClubSphere

A full-stack campus event management platform built for Manipal University Jaipur. ClubSphere connects students with clubs, events, and opportunities — powered by AI and built for the modern campus experience.

## Features

### For Students
- Browse and join 20+ campus clubs across technical, cultural, sports, literary, and more
- Discover and register for events with custom registration forms (individual & team)
- AI-powered event recommendations based on interests
- Real-time notifications for event reminders, club announcements, and registration updates
- Follow clubs and get updates on new events
- Personal dashboard with registered events, clubs, and profile settings

### For Club Admins
- Create and manage events with a rich form builder (Unstop-style registration)
- View event-wise registrations with search, filters, and CSV export
- Manage club members with approval-based membership system
- Post announcements to all club members
- Upload club logo, banner, and event posters via Cloudinary
- AI-powered event description generator (Gemini)

### For College Admins (Super Admin)
- Platform-wide analytics dashboard (users, clubs, events, registrations)
- Create, edit, and delete clubs with searchable president picker
- Manage all users — change roles, activate/deactivate accounts
- View all registrations across all events
- Club and event analytics with trends

### Platform Features
- AI FAQ Chatbot (Gemini-powered) available on every page
- Email notifications — registration confirmations, event reminders (24h & 1h), password reset, email verification
- OAuth login with Google and GitHub
- Role-based access control (Student, Club Admin, College Admin)
- Responsive design — works on mobile, tablet, and desktop
- Dark theme with premium glassmorphism UI

## Tech Stack

### Frontend
- **React 18** with Vite
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Three.js** / React Three Fiber for 3D hero section
- **Axios** for API calls
- **React Router v6** for routing

### Backend
- **Node.js** with Express
- **MongoDB** with Mongoose ODM
- **Redis** for token blacklisting (logout)
- **Cloudinary** for image uploads (avatars, logos, banners, posters)
- **Nodemailer** for email (Gmail SMTP)
- **Google Gemini AI** for chatbot, event descriptions, recommendations
- **Passport.js** for OAuth (Google, GitHub)
- **JWT** for authentication (HTTP-only cookies)
- **node-cron** for scheduled jobs (reminders, cleanup)

## Project Structure

```
eventplanner/
├── backend/
│   ├── config/          # Database, Redis, Cloudinary, Passport config
│   ├── controllers/     # Route handlers (auth, clubs, events, admin, AI, uploads, notifications, registrations)
│   ├── middleware/       # Auth, club, event, registration, upload middleware
│   ├── models/          # Mongoose schemas (User, Club, Event, Registration, Notification)
│   ├── routes/          # Express route definitions
│   ├── services/        # Notification service, Gemini AI service
│   ├── jobs/            # Cron jobs (reminders, cleanup)
│   ├── utils/           # Email sender, logger
│   └── index.js         # Server entry point
│
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios instance
│   │   ├── components/  # Reusable UI components
│   │   │   ├── landing/     # Landing page sections
│   │   │   ├── layout/      # Navbar
│   │   │   ├── clubs/       # ClubCard, ClubCardSkeleton
│   │   │   ├── events/      # EventCard, RegistrationCard, RegistrationForm
│   │   │   ├── club-admin/  # Admin dashboard components
│   │   │   ├── dashboard/   # Student dashboard components
│   │   │   ├── search/      # Search filters
│   │   │   └── ui/          # Shared UI primitives
│   │   ├── context/     # AuthContext, NotificationContext
│   │   ├── hooks/       # Custom hooks (useClubs, useEvents, useDashboard, etc.)
│   │   ├── pages/       # Page components
│   │   └── utils/       # Helper functions
│   └── index.html
│
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (Atlas or local)
- Redis (Cloud or local)
- Cloudinary account
- Gmail account (for SMTP)
- Google Gemini API key
- Google & GitHub OAuth credentials (optional)

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
PORT=4000
DB_CONNECT_STRING=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/<db>
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your_jwt_secret_here

# Redis
REDIS_PASSWORD=your_redis_password
REDIS_HOST=your_redis_host
REDIS_PORT=your_redis_port

# OAuth (optional)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:4000/auth/google/callback
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:4000/auth/github/callback

# Email (Gmail SMTP)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=your_email@gmail.com
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Gemini AI
GEMINI_API_KEY=your_gemini_api_key
```

Start the server:

```bash
nodemon index.js
```

### Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend/` directory:

```env
VITE_API_URL=http://localhost:4000
```

Start the dev server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

## API Endpoints

### Auth (`/user`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register new user |
| POST | `/login` | Login |
| POST | `/logout` | Logout |
| GET | `/profile` | Get profile |
| PATCH | `/profile` | Update profile |
| POST | `/forgot-password` | Send reset email |
| POST | `/reset-password/:token` | Reset password |
| GET | `/verify-email/:token` | Verify email |
| POST | `/send-verification` | Send verification email |
| POST | `/change-password` | Change password |
| DELETE | `/account` | Delete account |

### Clubs (`/clubs`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List all active clubs |
| GET | `/:clubId` | Get club details |
| GET | `/:clubId/members` | Get club members |
| GET | `/:clubId/events` | Get club events |
| POST | `/` | Create club (admin) |
| PATCH | `/:clubId` | Update club |
| POST | `/:clubId/join` | Request to join |
| POST | `/:clubId/leave` | Leave club |
| POST | `/:clubId/follow` | Toggle follow |
| PATCH | `/:clubId/members/:id/approve` | Approve/reject membership |

### Events (`/events`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List all events |
| GET | `/upcoming` | Upcoming events |
| GET | `/ongoing` | Ongoing events |
| GET | `/past` | Past events |
| GET | `/:eventId` | Event details |
| POST | `/` | Create event |
| PATCH | `/:eventId` | Update event |
| POST | `/:eventId/register` | Register for event |
| PATCH | `/:eventId/cancel` | Cancel registration |
| GET | `/:eventId/registrations` | Get registrations (admin) |

### Admin (`/admin`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users` | List all users |
| PATCH | `/users/:id/role` | Update user role |
| PATCH | `/users/:id/status` | Toggle user status |
| GET | `/clubs` | List all clubs |
| PATCH | `/clubs/:id/status` | Update club status |
| DELETE | `/clubs/:id` | Delete club |
| GET | `/analytics/platform` | Platform stats |
| GET | `/analytics/events` | Event analytics |
| GET | `/analytics/clubs` | Club analytics |

### AI (`/ai`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/chat` | FAQ chatbot |
| POST | `/generate-description` | Generate event description |

## Scheduled Jobs

| Job | Schedule | Description |
|-----|----------|-------------|
| Process scheduled notifications | Every minute | Sends pending notifications |
| 1-hour event reminders | Every minute | Sends reminders 1h before events |
| 24-hour event reminders | Every hour | Sends reminders 24h before events |
| Cleanup expired notifications | Daily 2 AM | Deletes expired notifications |
| Cleanup cancelled registrations | Daily 3 AM | Deletes cancelled registrations 7 days after event ends |

## Author

**Satyam Chaturvedi** — Full Stack Developer

Built with React, Node.js, MongoDB, and Gemini AI.
