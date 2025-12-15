# Centralized Error Handling Guide

## Overview

This guide explains how to use the centralized error handling system in the Doctor.mx backend. The system provides:

- **Consistent error response format** across all endpoints
- **Automatic error logging** with request tracking
- **Type-safe error creation** with predefined error codes
- **Request ID tracking** for debugging and monitoring
- **Rate limiting** on critical endpoints
- **Security headers** for protection against common attacks

## Architecture

### Components

1. **errorHandler.ts** - Core error handling utilities
   - `APIError` class for custom errors
   - Error response formatting
   - Error codes and status mapping
   - Error creators for common scenarios

2. **middleware.ts** - Express middleware
   - Request logging
   - Rate limiting
   - Security headers
   - CORS configuration
   - 404 handling

3. **validation.ts** - Input validation with Zod
   - 20+ validation schemas
   - Automatic error responses
   - Type-safe validation

## Setup

### 1. Import and Initialize Middleware

```typescript
import express from 'express';
import { setupMiddleware, setupErrorHandling, asyncHandler } from './server/lib/middleware';
import { errorHandler } from './server/lib/errorHandler';

const app = express();

// Parse JSON
app.use(express.json());

// Setup middleware (security, logging, rate limiting)
setupMiddleware(app);

// Your routes here
app.get('/api/example', asyncHandler(async (req, res) => {
  res.json({ message: 'Hello' });
}));

// Setup error handling (must be last)
setupErrorHandling(app);

app.listen(3001);
```

### 2. Use asyncHandler for Routes

Always wrap async route handlers with `asyncHandler` to automatically catch errors:

```typescript
import { asyncHandler } from './server/lib/errorHandler';

app.post('/api/bookings', asyncHandler(async (req, res) => {
  // Your async code here
  // Errors will be automatically caught and formatted
}));
```

## Error Response Format

All error responses follow this format:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "statusCode": 422,
    "timestamp": "2025-11-12T21:30:00.000Z",
    "requestId": "req_1234567890_abc123def",
    "details": {
      "errors": [
        {
          "field": "email",
          "message": "Invalid email format",
          "code": "invalid_string"
        }
      ]
    }
  }
}
```

## Success Response Format

All success responses follow this format:

```json
{
  "success": true,
  "data": {
    "id": "booking_123",
    "doctorId": "doctor_456",
    "appointmentDate": "2025-11-15"
  },
  "timestamp": "2025-11-12T21:30:00.000Z",
  "requestId": "req_1234567890_abc123def"
}
```

## Error Codes

### Client Errors (4xx)

- `BAD_REQUEST` (400) - Invalid request format
- `UNAUTHORIZED` (401) - Authentication required
- `FORBIDDEN` (403) - Access denied
- `NOT_FOUND` (404) - Resource not found
- `CONFLICT` (409) - Resource already exists
- `VALIDATION_ERROR` (422) - Input validation failed
- `RATE_LIMITED` (429) - Too many requests

### Server Errors (5xx)

- `INTERNAL_SERVER_ERROR` (500) - Unexpected error
- `NOT_IMPLEMENTED` (501) - Feature not implemented
- `SERVICE_UNAVAILABLE` (503) - Service temporarily unavailable
- `DATABASE_ERROR` (500) - Database operation failed
- `EXTERNAL_SERVICE_ERROR` (502) - External API error

### Business Logic Errors

- `AUTHENTICATION_FAILED` (401) - Login failed
- `PAYMENT_FAILED` (402) - Payment processing failed
- `SUBSCRIPTION_ERROR` (400) - Subscription issue
- `BOOKING_ERROR` (400) - Booking issue
- `VERIFICATION_ERROR` (400) - Verification failed

## Usage Examples

### Example 1: Simple Error Throwing

```typescript
import { createError, asyncHandler } from './server/lib/errorHandler';

app.get('/api/users/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const user = await getUser(id);
  
  if (!user) {
    throw createError.notFound('User');
  }
  
  res.json(formatSuccessResponse(user));
}));
```

### Example 2: Validation Error

```typescript
import { createError } from './server/lib/errorHandler';

app.post('/api/bookings', asyncHandler(async (req, res) => {
  const { doctorId, appointmentDate } = req.body;
  
  if (!doctorId || !appointmentDate) {
    throw createError.badRequest('Doctor ID and appointment date are required');
  }
  
  // Process booking
}));
```

### Example 3: Authorization Check

```typescript
import { createError } from './server/lib/errorHandler';

app.delete('/api/bookings/:id', asyncHandler(async (req, res) => {
  const booking = await getBooking(req.params.id);
  
  if (booking.userId !== req.user.id) {
    throw createError.forbidden('You cannot delete this booking');
  }
  
  await deleteBooking(req.params.id);
  res.json(formatSuccessResponse({ success: true }));
}));
```

### Example 4: Database Error Handling

```typescript
import { createError } from './server/lib/errorHandler';

app.post('/api/users', asyncHandler(async (req, res) => {
  try {
    const user = await createUser(req.body);
    res.json(formatSuccessResponse(user));
  } catch (error) {
    if (error.code === 'UNIQUE_VIOLATION') {
      throw createError.conflict('Email already exists');
    }
    throw createError.databaseError('Failed to create user');
  }
}));
```

### Example 5: External Service Error

```typescript
import { createError } from './server/lib/errorHandler';

app.post('/api/payments', asyncHandler(async (req, res) => {
  try {
    const result = await processPaymentWithStripe(req.body);
    res.json(formatSuccessResponse(result));
  } catch (error) {
    if (error.type === 'card_error') {
      throw createError.paymentFailed(error.message);
    }
    throw createError.externalServiceError('Stripe', { code: error.code });
  }
}));
```

### Example 6: Input Validation with Zod

```typescript
import { validateRequest } from './server/lib/validation';
import { CreateBookingSchema } from './server/lib/validation';

app.post('/api/bookings', 
  validateRequest(CreateBookingSchema),
  asyncHandler(async (req, res) => {
    // req.validatedBody contains validated data
    const booking = await createBooking(req.validatedBody);
    res.json(formatSuccessResponse(booking));
  })
);
```

## Middleware

### Request ID Middleware

Automatically adds a unique request ID to each request:

```
X-Request-ID: req_1234567890_abc123def
```

### Request Logging

Logs all requests and responses with:
- Method and path
- Status code
- Response time
- User ID (if authenticated)

### Rate Limiting

Three levels of rate limiting:

1. **API Limiter** - 100 requests per 15 minutes
2. **Auth Limiter** - 5 requests per 15 minutes (login endpoints)
3. **Payment Limiter** - 10 requests per minute (payment endpoints)

### Security Headers

Automatically adds:
- X-Frame-Options: DENY (clickjacking protection)
- X-Content-Type-Options: nosniff (MIME sniffing protection)
- X-XSS-Protection: 1; mode=block (XSS protection)
- Content-Security-Policy (CSP)
- Referrer-Policy
- Permissions-Policy

## Best Practices

### 1. Always Use asyncHandler

```typescript
// ✅ Good
app.get('/api/users', asyncHandler(async (req, res) => {
  const users = await getUsers();
  res.json(formatSuccessResponse(users));
}));

// ❌ Bad - errors won't be caught
app.get('/api/users', async (req, res) => {
  const users = await getUsers();
  res.json(users);
});
```

### 2. Use Specific Error Creators

```typescript
// ✅ Good - specific error with context
throw createError.bookingError('The selected time slot is not available');

// ❌ Bad - generic error
throw new Error('Booking failed');
```

### 3. Include Details for Debugging

```typescript
// ✅ Good - includes context
throw createError.databaseError('Failed to create user', {
  originalError: error.message,
  userId: req.user.id
});

// ❌ Bad - no context
throw createError.databaseError('Failed to create user');
```

### 4. Validate Input Early

```typescript
// ✅ Good - validate at the start
app.post('/api/bookings', asyncHandler(async (req, res) => {
  const { doctorId, date } = req.body;
  
  if (!doctorId || !date) {
    throw createError.badRequest('Doctor ID and date are required');
  }
  
  // Process booking
}));
```

### 5. Use Zod for Complex Validation

```typescript
// ✅ Good - type-safe validation
app.post('/api/bookings',
  validateRequest(CreateBookingSchema),
  asyncHandler(async (req, res) => {
    // Data is already validated and typed
    const booking = await createBooking(req.validatedBody);
    res.json(formatSuccessResponse(booking));
  })
);
```

## Monitoring and Debugging

### Request ID Tracking

Every request gets a unique ID that appears in:
- Response headers (`X-Request-ID`)
- Log entries
- Error responses

Use this ID to track a request through logs:

```bash
grep "req_1234567890_abc123def" logs/*.log
```

### Error Logging

Errors are automatically logged with:
- Error code and message
- Request details (method, path, IP)
- User ID (if authenticated)
- Stack trace (in development)
- Custom details

### Development Mode

In development (`NODE_ENV=development`):
- Error stack traces are included in responses
- All debug details are logged
- Rate limiting is disabled

In production (`NODE_ENV=production`):
- Stack traces are hidden
- Only essential error info is logged
- Rate limiting is active

## Migration Guide

### Converting Existing Routes

Before:
```typescript
app.post('/api/bookings', async (req, res) => {
  try {
    const booking = await createBooking(req.body);
    res.json(booking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});
```

After:
```typescript
app.post('/api/bookings',
  validateRequest(CreateBookingSchema),
  asyncHandler(async (req, res) => {
    const booking = await createBooking(req.validatedBody);
    res.json(formatSuccessResponse(booking));
  })
);
```

## Troubleshooting

### Errors Not Being Caught

**Problem**: Errors in async functions aren't being caught

**Solution**: Wrap route handler with `asyncHandler`

```typescript
// ❌ Wrong
app.get('/api/users', async (req, res) => {
  const users = await getUsers(); // Error won't be caught
});

// ✅ Correct
app.get('/api/users', asyncHandler(async (req, res) => {
  const users = await getUsers(); // Error will be caught
}));
```

### Response Format Inconsistent

**Problem**: Some responses use different format

**Solution**: Always use `formatSuccessResponse()` and `formatErrorResponse()`

```typescript
// ✅ Correct
res.json(formatSuccessResponse(data));

// ❌ Wrong
res.json(data);
```

### Rate Limiting Too Strict

**Problem**: Legitimate requests are being rate limited

**Solution**: Adjust limits in middleware.ts or disable for development

```typescript
skip: (req) => process.env.NODE_ENV === 'development'
```

## Testing

### Testing Error Responses

```typescript
describe('Error Handling', () => {
  it('should return 404 for missing resource', async () => {
    const res = await request(app)
      .get('/api/users/nonexistent');
    
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('should return 422 for validation error', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .send({ /* invalid data */ });
    
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
```

## Summary

The centralized error handling system provides:

✅ Consistent error responses across all endpoints
✅ Automatic error logging and tracking
✅ Type-safe error creation
✅ Request ID tracking for debugging
✅ Rate limiting on critical endpoints
✅ Security headers for protection
✅ Easy migration from existing code

For more examples, see `errorHandlingExample.ts`
