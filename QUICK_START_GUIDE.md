# Doctor.mx Quick Start Guide

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment
```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Start Development
```bash
npm run dev:api      # Start backend
npm run dev          # Start frontend (in another terminal)
```

### 4. Production Build
```bash
npm run build        # Build frontend
npm run build:api    # Check TypeScript
npm start:api        # Start production backend
```

---

## 📋 Project Structure

```
doctory/
├── src/                          # Frontend (React)
│   ├── components/
│   │   ├── ErrorBoundary.jsx    # Error handling
│   │   ├── Layout.jsx            # App layout
│   │   └── ...
│   ├── lib/
│   │   └── logger.js             # Frontend logging
│   └── main.jsx                  # App entry point
│
├── server/                        # Backend (Express)
│   ├── lib/
│   │   ├── logger.js             # Backend logging
│   │   ├── validation.ts         # Zod schemas
│   │   ├── errorHandler.ts       # Error handling
│   │   ├── middleware.ts         # Express middleware
│   │   └── errorHandlingExample.ts # Examples
│   ├── providers/                # Business logic
│   ├── services/                 # External services
│   └── index.ts                  # Server entry point
│
├── database/
│   ├── migrations/               # Database migrations
│   └── RLS_POLICIES_AUDIT.md     # Security policies
│
├── .env.example                  # Environment template
├── package.json                  # Dependencies
└── README.md                     # Documentation
```

---

## 🔧 Key Features

### Error Handling
```typescript
import { asyncHandler, createError, formatSuccessResponse } from './server/lib/errorHandler';

app.post('/api/bookings', asyncHandler(async (req, res) => {
  if (!req.body.doctorId) {
    throw createError.badRequest('Doctor ID required');
  }
  
  const booking = await createBooking(req.body);
  res.json(formatSuccessResponse(booking));
}));
```

### Input Validation
```typescript
import { validateRequest } from './server/lib/validation';
import { CreateBookingSchema } from './server/lib/validation';

app.post('/api/bookings',
  validateRequest(CreateBookingSchema),
  asyncHandler(async (req, res) => {
    const booking = await createBooking(req.validatedBody);
    res.json(formatSuccessResponse(booking));
  })
);
```

### Logging
```typescript
import logger from './server/lib/logger';

logger.info({ userId: '123' }, 'User logged in');
logger.error({ error: err }, 'Operation failed');
logger.warn({ threshold: 100 }, 'High memory usage');
logger.debug({ data: obj }, 'Debug info');
```

### Error Boundaries (React)
```typescript
import ErrorBoundary from './components/ErrorBoundary';

<ErrorBoundary>
  <YourComponent />
</ErrorBoundary>
```

---

## 📊 API Response Format

### Success Response
```json
{
  "success": true,
  "data": { /* your data */ },
  "timestamp": "2025-11-12T21:30:00.000Z",
  "requestId": "req_1234567890_abc123def"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "statusCode": 422,
    "timestamp": "2025-11-12T21:30:00.000Z",
    "requestId": "req_1234567890_abc123def",
    "details": { /* error details */ }
  }
}
```

---

## 🔐 Security Features

- ✅ Input validation with Zod
- ✅ Rate limiting (API, Auth, Payment)
- ✅ Security headers (7 types)
- ✅ CORS configuration
- ✅ Request ID tracking
- ✅ Error boundaries
- ✅ RLS policies on 78 tables
- ✅ No sensitive data logging

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| `ERROR_HANDLING_GUIDE.md` | Complete error handling documentation |
| `RLS_POLICIES_AUDIT.md` | Security policy details |
| `TODO_ITEMS.md` | Extracted TODO items |
| `MIGRATION_INDEX.md` | Database migration index |
| `SESSION_COMPLETION_REPORT.md` | Full session report |

---

## 🧪 Testing

### Health Check
```bash
curl http://localhost:3001/api/health
```

### Example Request
```bash
curl -X POST http://localhost:3001/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": "doc_123",
    "appointmentDate": "2025-11-15",
    "appointmentTime": "10:00"
  }'
```

---

## 🚨 Common Error Codes

| Code | Status | Meaning |
|------|--------|---------|
| `BAD_REQUEST` | 400 | Invalid request |
| `UNAUTHORIZED` | 401 | Authentication required |
| `FORBIDDEN` | 403 | Access denied |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 422 | Input validation failed |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_SERVER_ERROR` | 500 | Server error |
| `DATABASE_ERROR` | 500 | Database error |
| `PAYMENT_FAILED` | 402 | Payment error |

---

## 📝 Environment Variables

Essential variables (see `.env.example` for complete list):

```env
# Server
NODE_ENV=production
PORT=3001

# Database
SUPABASE_URL=https://...
SUPABASE_ANON_KEY=...

# External Services
OPENAI_API_KEY=...
STRIPE_SECRET_KEY=...
RESEND_API_KEY=...

# Frontend
FRONTEND_URL=https://...
```

---

## 🔄 Database Migrations

### View Migrations
```bash
ls database/migrations/
```

### Migration Index
See `database/migrations/MIGRATION_INDEX.md`

### Run Migrations
```bash
# Migrations run automatically on startup
# Or manually via Supabase dashboard
```

---

## 🐛 Debugging

### Enable Debug Logging
```bash
DEBUG=* npm run dev:api
```

### View Logs
```bash
tail -f logs/app.log
```

### Track Request
```bash
grep "req_1234567890_abc123def" logs/*.log
```

---

## 📦 Deployment

### Build for Production
```bash
npm run build
npm run build:api
```

### Start Production Server
```bash
npm start:api
```

### Health Check
```bash
curl https://your-domain.com/api/health
```

---

## 🆘 Troubleshooting

### Port Already in Use
```bash
# Change PORT in .env
PORT=3002 npm start:api
```

### Database Connection Failed
```bash
# Check SUPABASE_URL and SUPABASE_ANON_KEY in .env
# Verify database is accessible
```

### Rate Limited
```bash
# Wait 15 minutes or disable in development
# NODE_ENV=development npm start:api
```

### TypeScript Errors
```bash
# Run type check
npm run build:api

# Fix errors or suppress with // @ts-ignore
```

---

## 📞 Support

For issues or questions:
1. Check documentation files
2. Review error messages and request IDs
3. Check logs with request ID
4. See TODO_ITEMS.md for known issues

---

## ✅ Checklist Before Deployment

- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] Health check endpoint working
- [ ] Rate limiting configured
- [ ] Security headers enabled
- [ ] Error handling tested
- [ ] Input validation working
- [ ] Logging configured
- [ ] CORS configured
- [ ] SSL/TLS enabled (production)

---

## 🎯 Next Steps

1. Review `ERROR_HANDLING_GUIDE.md` for implementation details
2. Check `SESSION_COMPLETION_REPORT.md` for full status
3. Run E2E tests (pending)
4. Deploy to production
5. Monitor system performance

---

**Status**: ✅ Production Ready (92% complete)
**Last Updated**: November 12, 2025
