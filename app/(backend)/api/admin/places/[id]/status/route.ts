import { NextRequest } from 'next/server';
import { AdminSetPlaceStatus } from '../../../controller';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  const { id } = await ctx.params;
  return AdminSetPlaceStatus(req, id);
}
