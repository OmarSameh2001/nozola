import { NextRequest } from 'next/server';
import { listFavorites } from '../controller';

export async function GET(req: NextRequest) {
  return listFavorites(req);
}
