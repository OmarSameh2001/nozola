import { NextRequest } from 'next/server';
import { GetMyPlaces } from '../controller';

export async function GET(req: NextRequest) {
  return GetMyPlaces(req);
}
