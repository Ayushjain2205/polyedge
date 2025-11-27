import { getMarkets } from "@/lib/polymarket";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const tag = searchParams.get("tag") || undefined;

  const markets = await getMarkets(tag);
  
  return Response.json(markets);
}
