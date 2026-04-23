import { NextRequest } from 'next/server';
import { DeleteReview, UpdateReview } from '../controller';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  const { id } = await ctx.params;
  return UpdateReview(req, id);
}

export async function DELETE(req: NextRequest, ctx: RouteContext) {
  const { id } = await ctx.params;
  return DeleteReview(req, id);
}
