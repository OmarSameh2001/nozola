import { NextRequest } from 'next/server';
import { addFavorite, removeFavorite } from '../../controller';

type RouteContext = { params: Promise<{ placeId: string }> };

export async function POST(req: NextRequest, ctx: RouteContext) {
  const { placeId } = await ctx.params;
  return addFavorite(req, placeId);
}

export async function DELETE(req: NextRequest, ctx: RouteContext) {
  const { placeId } = await ctx.params;
  return removeFavorite(req, placeId);
}
