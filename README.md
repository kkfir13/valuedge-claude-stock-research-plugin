# ValuEdge for Claude — Stock Analysis MCP, Intrinsic Value Screener & Portfolio Tracker

**Research and compare stocks, screen for potentially undervalued companies, and review your own portfolio with Claude.** ValuEdge brings **stock valuation, DCF/fair-value estimates, margin of safety, fundamental analysis, daily technical indicators, and portfolio tracking** to supported Claude workflows using its remote Model Context Protocol (MCP) connector and task-focused Claude Skills. It does not execute brokerage trades.

**Connect:** [ValuEdge in Claude Directory](https://claude.ai/directory/valuedge) · [Setup and account connection](https://valuedge.app/connect?utm_source=github&utm_medium=readme&utm_campaign=mcp_discovery&utm_content=valuedge-claude-plugin) · [Full MCP documentation](https://github.com/kkfir13/valuedge-mcp)

## Example prompts: what can ValuEdge do in Claude?

| Intent | Example | Skills / MCP tools |
| --- | --- | --- |
| Stock analysis and intrinsic value | "Analyze AAPL fair value, margin of safety, and key assumptions." | `valuedge-valuation-review`; `get_stock_valuation`, `get_stock_fundamentals` |
| Stock screener | "Find undervalued stocks with a positive margin of safety." | `valuedge-stock-screening`; `screen_stocks` |
| Stock comparisons | "Compare GOOGL and MSFT fundamentals and valuations." | `valuedge-valuation-review`; `compare_stocks` |
| Technical analysis | "Check NVDA's daily RSI, moving averages and trend." | `valuedge-technical-analysis`; `get_stock_technicals` |
| Portfolio tracker | "Review my holdings and concentration risk." | `valuedge-portfolio-review`; `get_my_portfolio`, `analyze_my_portfolio` |
| Watchlist and alerts | "Show my saved stocks and Smart Alerts." | `valuedge-watchlist-management`; watchlist and alert tools |
| Dividend tracker | "Show my tracked dividends and the dividend calendar." | `valuedge-dividend-research`; `get_dividend_calendar`, `get_my_dividend_tracker` |
| Smart Alerts | "Which Smart Alerts changed for my holdings?" | `valuedge-smart-alerts`; `get_my_smart_alerts` |
| Portfolio records | "Correct an entry in my portfolio transaction history." | `valuedge-portfolio-transactions`; authorized record-write tools |
| Trading journal | "Review matched closed trades and realized P&L by currency, and flag missing cost basis." | `analyze_trading_performance`, `get_closed_trades` |
| Backtesting with daily stock and ETF prices | "Preview a daily AAPL strategy and its costs before I confirm a backtest." | `preview_backtest`, `run_backtest`, `get_backtest_result`, `list_saved_backtests` |
| Strategy research | "Explore supported strategy candidates and explain their validation evidence." | `discover_trading_strategies` |

**Coverage is conditional.** Check each tool's current schema, authorization requirements, account quotas and data coverage. ValuEdge may withhold incomplete valuations or unsupported market data. Daily technical signals are not live intraday quotes.

## Screening modes and Quant context

The connected screener supports US valuation requests, independent US fundamental screening, and supported international exchanges or `GLOBAL`. Fundamental and international modes require an eligible Lite, Premium or Unlimited account; Free and signup Trial retain the existing US allowance. These modes have different coverage and result limits. [Review the screening modes](https://valuedge.app/connect/stock-screener-mcp#screening-modes).

Eligible, supported research responses can include **ValuEdge Quant** scores for **Safety, Quality, Value, Growth and Momentum**, plus a weighted **Opportunity Score**. Include the returned score date and coverage; missing scores are unavailable evidence, not zero. This context can accompany supported valuation, fundamental, technical and comparison responses, and eligible screening, portfolio or watchlist rows. Availability depends on the response, security and account.

Backtests use daily price history in the existing Research Lab. Review strategy rules, available history, commission and slippage before confirming a run. Strategy discovery is bounded and can return no qualifying candidate; historical simulations do not establish future outperformance. Account and Research Lab limits apply.

## Connect in Claude

1. Add the plugin in Claude once it is available in the directory.
2. Connect the existing **ValuEdge — Stock Research & Portfolio Analysis** connector when prompted.
3. Sign in to your own ValuEdge account using the normal OAuth flow **only** when using account-scoped or metered research tools. An eligible plan and available research allowance may be required. Do not share API keys or passwords.
4. Ask natural-language research questions or invoke one of the eight skills.

## Connected tool permissions

The plugin contains eight instruction-only skills and connects to the ValuEdge research service. The connector can send product feedback, save and edit ValuEdge records, and delete eligible manual transactions or saved watchlist items.

- **Send feedback.** `send_feedback` sends a product issue or suggestion to ValuEdge under the user's separate feedback permission and any approval required by Claude. Reports omit personal and financial data, ticker symbols, credentials, prompts, and conversation transcripts.
- **Record or edit manual transactions.** `record_my_portfolio_transaction` records a BUY or SELL that already occurred in a manual ValuEdge portfolio. `edit_my_portfolio_transaction` can correct the quantity or entry price of an eligible manually recorded BUY. These tools require portfolio write permission and operate on ValuEdge records.
- **Permanently delete manual records.** `remove_my_portfolio_transaction` deletes one eligible manually recorded BUY or SELL after explicit confirmation. `remove_my_portfolio_holding` deletes the eligible manual transaction history for one holding in a specific portfolio after the user reviews and confirms the affected records. The tools exclude imported and broker-synced records.
- **Manage watchlists.** `add_to_my_watchlist` adds a verified stock or ETF, and `remove_from_my_watchlist` deletes a saved watchlist item. `create_my_watchlist` and `rename_my_watchlist` create or rename an eligible watchlist folder. These tools require separate watchlist write permission. The skill confirms the exact destination and intended change before a write.
- **Change alert monitoring.** `manage_my_smart_alert_monitoring` can activate or pause Smart Alerts monitoring for one ticker with separate editing permission and the user's confirmed choice.
- **Prepare or save simulations.** `preview_backtest` can prepare a bounded historical cache. `discover_trading_strategies` can compute and cache a historical research study. `run_backtest` runs a confirmed historical strategy and saves the result to the user's ValuEdge account.

These actions do not place brokerage orders, move funds, make payments, publish content, or grant account access.

## Frequently asked questions

### Can Claude analyze a stock's intrinsic value or DCF estimate?

Yes, when the ValuEdge valuation tool is available for the ticker and your authorization. Request available fair value, margin of safety, model assumptions and source dates. Model values are estimates, not guaranteed targets; missing values must not be invented.

### Can Claude screen for undervalued stocks?

Yes. The `screen_stocks` tool supports US valuation screening, independent US fundamental screening, and explicit supported international markets. Select the mode that matches the request and report the returned coverage and limits. OAuth and plan eligibility apply; none of the modes guarantees an exhaustive market scan.

### Can Claude check my investment portfolio and dividend income?

With your own ValuEdge OAuth connection, the supported portfolio and dividend tools can review available holdings, concentration, valuation coverage, and tracked dividend data. No brokerage connection is necessary for public stock research.

### Can the ValuEdge Claude plugin buy or sell stocks?

No. Permissioned tools can change eligible **manual ValuEdge records** or watchlists following a clear request and required confirmation. They do not send broker orders, rebalance brokerage accounts, or transfer funds.

### Are the technical indicators live or intraday?

No. Supported technical readings are daily/end-of-day observations with data-as-of dates where supplied.

### Does this GitHub repo guarantee Claude directory publication?

No. A plugin package must pass the relevant directory review separately. For the existing standalone connector, use [the published Claude directory link](https://claude.ai/directory/valuedge).

## Evidence and privacy

Data is returned from ValuEdge as available; display source dates, warning/withholding reasons and coverage limits. A failed tool call is not a zero or an unsupported ticker. For collection, processing and retention consult [ValuEdge Privacy](https://valuedge.app/privacy) and [Terms](https://valuedge.app/terms).

## License

The MIT license covers original plugin instructions and documentation. ValuEdge brand assets and third-party data retain their rights.
