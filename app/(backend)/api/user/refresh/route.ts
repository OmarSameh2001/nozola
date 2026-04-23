import { NextRequest, NextResponse } from 'next/server';
import { refreshAccessToken } from '../controller';

export async function POST(req: NextRequest) {
  try {
    return await refreshAccessToken(req);
  } catch (error) {
    console.error('Refresh token error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
