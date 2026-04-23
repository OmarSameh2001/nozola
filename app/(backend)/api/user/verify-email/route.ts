import { NextRequest } from 'next/server';
import { verifyEmail } from '../controller';

export async function GET(req: NextRequest) {
  return verifyEmail(req);
}
