import { NextResponse } from "next/server";
import { fetchTradingTipsHistory } from "@/lib/trading-tips-history";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await fetchTradingTipsHistory();
  return NextResponse.json(result, {
    status: 200,
    headers: {
      "Cache-Control": "public, s-maxage=20, stale-while-revalidate=60",
    },
  });
}
