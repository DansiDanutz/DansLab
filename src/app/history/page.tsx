import type { Metadata } from "next";
import { TradingTipsHistoryView } from "@/components/history/TradingTipsHistoryView";
import { fetchTradingTipsHistory } from "@/lib/trading-tips-history";
import "./history.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trading Tips History",
  description:
    "Live archive of every 12-hour SemeOS Trading Commander tip relayed by Samantha to Dan, graded against 1-hour Binance Futures candles.",
};

export default async function HistoryPage() {
  const initial = await fetchTradingTipsHistory();
  return <TradingTipsHistoryView initial={initial} />;
}
