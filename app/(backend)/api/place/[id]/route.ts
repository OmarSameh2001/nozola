import { NextRequest, NextResponse } from 'next/server';
import { DeletePlace, PatchPlace } from './controller';

export async function PATCH(req: NextRequest) {
  const response = await PatchPlace(req);
  
  return response;
}

export async function DELETE(req: NextRequest) {
  const response = await DeletePlace(req);
  
  return response;
}