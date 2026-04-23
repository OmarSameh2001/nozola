import { NextRequest } from 'next/server';
import { AdminListUsers } from '../controller';

export async function GET(req: NextRequest) {
  return AdminListUsers(req);
}
