import { NextRequest } from 'next/server';
import { AdminListAudit } from '../controller';

export async function GET(req: NextRequest) {
  return AdminListAudit(req);
}
