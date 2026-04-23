import { NextRequest } from 'next/server';
import { CreateReview, ListReviews } from '../../../review/controller';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: RouteContext) {
  const { id } = await ctx.params;
  return ListReviews(req, id);
}

export async function POST(req: NextRequest, ctx: RouteContext) {
  const { id } = await ctx.params;
  return CreateReview(req, id);
}
