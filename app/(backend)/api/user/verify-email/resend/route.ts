import { NextRequest } from 'next/server';
import { resendVerifyEmail } from '../../controller';

export async function POST(req: NextRequest) {
  return resendVerifyEmail(req);
}
