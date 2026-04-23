import { NextRequest } from 'next/server';
import { AdminStats } from './controller';

export async function GET(req: NextRequest) {
  return AdminStats(req);
}
