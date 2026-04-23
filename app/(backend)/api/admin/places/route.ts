import { NextRequest } from 'next/server';
import { AdminListPlaces } from '../controller';

export async function GET(req: NextRequest) {
  return AdminListPlaces(req);
}
