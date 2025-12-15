# Doctor.mx Architecture Documentation

## Overview

This document describes the refactored architecture of the Doctor.mx platform, implementing strict separation of concerns and single source of truth principles.

## Directory Structure

```
doctory/
├── shared/                    # Shared code between client and server
│   ├── types/                 # TypeScript type definitions
│   │   └── index.ts          # All shared types (User, Doctor, Chat, etc.)
│   ├── constants/            # Shared constants and enums
│   │   └── index.ts          # Specialties, error messages, config values
│   └── utils/                # Pure utility functions
│       └── index.ts          # String, date, currency, validation utils
│
├── server/                   # Backend API server
│   ├── index.ts             # Main entry point (legacy monolith)
│   ├── index.refactored.ts  # New modular entry point
│   ├── routes/              # Express route handlers by domain
│   │   ├── index.ts         # Route aggregator
│   │   ├── health.ts        # Health check endpoints
│   │   ├── chat.ts          # AI chat endpoints
│   │   ├── doctors.ts       # Doctor directory endpoints
│   │   ├── bookings.ts      # Appointment booking endpoints
│   │   └── payments.ts      # Stripe payment endpoints
│   ├── providers/           # Business logic and external services
│   │   ├── openai.ts        # OpenAI integration
│   │   ├── booking.ts       # Booking logic
│   │   ├── payments.ts      # Stripe integration
│   │   ├── ratings.ts       # Review system
│   │   └── ...              # Other providers
│   ├── middleware/          # Express middleware
│   │   └── auth.ts          # JWT authentication
│   ├── lib/                 # Core libraries
│   │   ├── supabase.js      # Supabase client
│   │   ├── logger.js        # Pino logger
│   │   └── env.ts           # Environment validation
│   └── types/               # Server-specific types
│       └── chat.ts          # Chat response types
│
├── src/                     # Frontend React application
│   ├── App.jsx              # Main app component
│   ├── main.jsx             # Entry point
│   ├── components/          # React components
│   ├── contexts/            # React contexts
│   ├── hooks/               # Custom hooks
│   ├── lib/                 # Frontend utilities
│   └── pages/               # Page components
│
└── tsconfig.json            # TypeScript configuration
```

## Key Architectural Principles

### 1. Separation of Concerns

**Routes** handle HTTP request/response only:
- Parse request parameters
- Call appropriate provider functions
- Format and return responses
- Handle errors

**Providers** contain business logic:
- Database operations
- External API calls
- Data transformation
- Business rules

**Middleware** handles cross-cutting concerns:
- Authentication
- Rate limiting
- Logging
- Error handling

### 2. Single Source of Truth

**Types** (`shared/types/index.ts`):
- All TypeScript interfaces defined once
- Used by both client and server
- Prevents type drift

**Constants** (`shared/constants/index.ts`):
- No magic strings in code
- Centralized configuration
- Easy to update

**Utils** (`shared/utils/index.ts`):
- Pure functions
- No side effects
- Testable

### 3. Environment Validation

The `server/lib/env.ts` module:
- Validates all required env vars on startup
- Fails fast in production if misconfigured
- Provides type-safe access to config

```typescript
import { getEnv, featureFlags } from './lib/env.js';

const env = getEnv();
if (featureFlags.hasStripe()) {
  // Stripe is configured
}
```

## Migration Path

### Current State
- `server/index.ts` is the legacy monolith (3400+ lines) - still functional
- New modular routes in `server/routes/` - fully implemented
- Both can coexist during transition

### Target State
- Use `server/index.refactored.ts` as entry point
- All routes in `server/routes/`
- Clean separation of concerns

### Migration Steps
1. ✅ Create shared types/constants/utils
2. ✅ Create modular route files (11 route modules)
3. ✅ Create auth middleware
4. ✅ Create environment validation
5. ✅ Migrate routes: health, chat, doctors, bookings, payments, verification, reviews, subscriptions, referrals, analytics, gamification, vision
6. ⏳ Update package.json scripts to use refactored entry
7. ⏳ Remove legacy index.ts after full testing

## API Endpoints

### Health
- `GET /api/health` - System health check
- `GET /api/test` - Simple test
- `GET /api/ai/health` - AI service health

### Chat
- `POST /api/chat` - Main AI chat (auth required)
- `POST /api/chat/turn` - Schema v2 chat
- `POST /api/chat/save` - Save conversation
- `POST /api/chat/share` - Share conversation
- `GET /api/chat/shared/:token` - Get shared conversation

### Doctors
- `GET /api/doctors` - List doctors with filters
- `GET /api/doctors/:id` - Get single doctor
- `GET /api/doctors/:id/availability` - Get availability
- `GET /api/doctors/:id/badges` - Get badges
- `GET /api/doctors/:id/reviews` - Get reviews

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/available` - Get available slots
- `GET /api/bookings/doctor/:id` - Doctor's bookings
- `GET /api/bookings/patient/:id` - Patient's bookings
- `PUT /api/bookings/:id/cancel` - Cancel booking

### Payments
- `POST /api/payments/checkout` - Create checkout session
- `POST /api/payments/intent` - Create payment intent
- `GET /api/payments/session/:id` - Get session
- `POST /api/payments/webhook` - Stripe webhook

## Best Practices

### Adding New Endpoints

1. Create route file in `server/routes/`
2. Import and use providers for business logic
3. Use shared types for request/response
4. Add to `server/routes/index.ts`
5. Document in this file

### Adding New Types

1. Add to `shared/types/index.ts`
2. Export from index
3. Import where needed

### Error Handling

Use constants for error messages:
```typescript
import { ERROR_MESSAGES } from '../../shared/constants/index.js';

res.status(500).json({ error: ERROR_MESSAGES.INTERNAL_ERROR });
```

## Performance Considerations

- Rate limiting on all `/api/` routes
- Database connection pooling via Supabase
- Lazy loading in frontend
- Image optimization with Sharp

## Security

- JWT validation via Supabase Auth
- Server-side token verification
- No secrets in client code
- Environment variable validation
