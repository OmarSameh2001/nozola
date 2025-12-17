import { NextRequest, NextResponse } from 'next/server';
import { AddNewPlace, GetPlaces } from './controller';

export async function POST(req: NextRequest) {
  const response = await AddNewPlace(req);
  
  return response;
}

export async function GET(req: NextRequest) {
  const response = await GetPlaces(req);
  
  return response;
}
