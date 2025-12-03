import { successResponse } from '@/lib/auth';

export async function GET() {
  return successResponse({ status: 'ok', timestamp: new Date().toISOString() });
}

