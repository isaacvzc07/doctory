import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock generic builder for Supabase chaining
const createMockBuilder = (data: any[] = []) => {
  const builder: any = {
    select: vi.fn(() => builder),
    insert: vi.fn(() => builder),
    update: vi.fn(() => builder),
    delete: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    neq: vi.fn(() => builder),
    gt: vi.fn(() => builder),
    gte: vi.fn(() => builder),
    lt: vi.fn(() => builder),
    lte: vi.fn(() => builder),
    in: vi.fn(() => builder),
    is: vi.fn(() => builder),
    like: vi.fn(() => builder),
    ilike: vi.fn(() => builder),
    or: vi.fn(() => builder),
    contains: vi.fn(() => builder),
    range: vi.fn(() => builder),
    limit: vi.fn(() => builder),
    order: vi.fn(() => builder),
    single: vi.fn(() => builder),
    maybeSingle: vi.fn(() => builder),
    // Add then() to make it awaitable and return mock data
    then: (resolve: any) => Promise.resolve({ data, error: null, count: data.length }).then(resolve)
  };
  return builder;
};

// Mock Supabase client
vi.mock('../server/lib/supabase.js', () => ({
  supabase: {
    from: vi.fn(() => createMockBuilder([
      { id: 1, name: 'Test Doctor', full_name: 'Dr. Test', license_status: 'verified' }
    ])),
    auth: {
      getUser: vi.fn().mockResolvedValue({ 
        data: { user: { id: 'test-user-id', email: 'test@example.com' } }, 
        error: null 
      }),
    }
  }
}));

// Mock Environment Variables
process.env.SUPABASE_URL = 'https://mock.supabase.co';
process.env.SUPABASE_ANON_KEY = 'mock-key';
process.env.NODE_ENV = 'test';
