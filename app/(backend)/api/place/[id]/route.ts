import { NextRequest } from 'next/server';
import { DeletePlace, GetPlaceById, PatchPlace } from './controller';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: RouteContext) {
  const { id } = await ctx.params;
  return GetPlaceById(req, id);
}

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  const { id } = await ctx.params;
  return PatchPlace(req, id);
}

export async function DELETE(req: NextRequest, ctx: RouteContext) {
  const { id } = await ctx.params;
  return DeletePlace(req, id);
}
