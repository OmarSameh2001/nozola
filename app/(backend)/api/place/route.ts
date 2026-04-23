import { NextRequest } from 'next/server';
import { AddNewPlace, GetPlaces } from './controller';

export async function POST(req: NextRequest) {
  return AddNewPlace(req);
}

export async function GET(req: NextRequest) {
  return GetPlaces(req);
}
