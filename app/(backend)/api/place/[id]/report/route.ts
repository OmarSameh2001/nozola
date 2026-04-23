import { NextRequest } from 'next/server';
import { CreateReport } from '../../../report/controller';

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: RouteContext) {
  const { id } = await ctx.params;
  return CreateReport(req, id);
}
