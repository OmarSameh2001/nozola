import { NextRequest } from 'next/server';
import { AdminListReports } from '../controller';

export async function GET(req: NextRequest) {
  return AdminListReports(req);
}
