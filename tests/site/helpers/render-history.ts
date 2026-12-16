// Prints the server-rendered /history view. utc-time.test.ts runs it once per time zone.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { TradingTipsHistoryView } from "../../../src/components/history/TradingTipsHistoryView";
import { samplePayload } from "./history-sample";

const initial = { payload: samplePayload, feedSource: "github-api", fetchedAt: samplePayload.updatedAt ?? "", error: null } as const;
process.stdout.write(renderToStaticMarkup(createElement(TradingTipsHistoryView, { initial })));
