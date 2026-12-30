import { TradingTipsHistoryView } from "@/components/history/TradingTipsHistoryView";
import { fetchTradingTipsHistory } from "@/lib/trading-tips-history";
import "./history.css";
import { pageMetadata } from "@/lib/page-metadata";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  path: "/history",
  title: "AI Crypto Trading Tips, Graded",
  description:
    "Every 12-hour trading tip from SemeOS, archived and graded against 1-hour Binance Futures candles. See which calls hit and which missed.",
});

export default async function HistoryPage() {
  const initial = await fetchTradingTipsHistory();
  return <TradingTipsHistoryView initial={initial} />;
}
