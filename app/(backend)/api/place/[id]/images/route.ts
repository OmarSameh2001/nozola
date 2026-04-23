import { NextRequest } from 'next/server';
import { UpdateImage } from '../controller';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  const { id } = await ctx.params;
  return UpdateImage(req, id);
}
