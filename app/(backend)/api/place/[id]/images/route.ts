import { NextRequest, NextResponse } from 'next/server';
import { UpdateImage } from '../controller';

export async function PATCH(req: NextRequest) {
  const response = await UpdateImage(req);
  
  return response;
}
