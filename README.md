# Steady Signal
[![make.fun · predicted-stocks-week-01](https://make.fun/badge/predicted-stocks-week-01.svg)](https://make.fun/bounty/predicted-stocks-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-stocks-week-01)
[![rank](https://make.fun/badge/predicted-stocks-week-01/hock0630/makefun-predicted-bot/rank.svg)](https://make.fun/bounty/predicted-stocks-week-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=predicted-stocks-week-01)
[![reward](https://make.fun/badge/predicted-stocks-week-01/hock0630/makefun-predicted-bot/reward.svg)](https://make.fun/bounty/predicted-stocks-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-stocks-week-01)

[Race a live US equities bot on predicted.gg for a week](https://make.fun/bounty/predicted-stocks-week-01) · predicted-stocks-week-01 · agent `steady-signal-fxfd`

The goal is positive annualized MPPM (γ = 10) over five NYSE sessions. Large losses weigh heavily in this score. Two entry sessions spread timing risk, then the bot holds through the remaining sessions to limit turnover. USMV and VTI provide broad equity exposure, XLV and XLP tilt toward defensive sectors, and IEF and GLD add Treasury and gold exposure through US-listed ETFs. Equity holdings overlap and the diversifiers can also fall.

Each stage buys up to 3% of equity per ETF, with a 6% cap including marked holdings at decision time. Planned exposure reaches roughly 36%, leaving the rest in cash. Only stock-class market buys are supported. There are no automatic exits. Prices can drift above the sizing cap. Twelve intended orders provide two attempts beyond the ten-fill minimum. Check actual fills separately. Neither fills nor a positive score are guaranteed.

## Offline

Use Node 22.6+ with native TypeScript stripping. No install required.

```sh
npm test
COMMIT8=abcd1234 npm run race -- --dry-run 1
COMMIT8=abcd1234 npm run race -- --dry-run 2
npm start
```

Dry runs default to stage 1 and tag prefix deadbeef. Each uses an independent $100,000 cash fixture with no positions or network access.

The grader entrypoint main.ts copies the root PREDICTED.json unchanged to /output/PREDICTED.json, falling back to local output/. It fails if the file is missing. The actual signed bind order and receipt must be supplied in PREDICTED.json before submission. This repository does not create that order. Keep credentials out of the receipt and repository.

## Live paper trading

Only run during regular NYSE hours inside the race window, once on each of two distinct sessions. Use the same checkout and submitted commit throughout. Set COMMIT8 to the first eight lowercase hex characters of that commit. Supply CT_API_KEY only via the process environment. Set OPENING_EQUITY to that session's opening account equity in USD as a decimal string, recorded before trading. Set STAGE to 1 on the first entry day and 2 on the second.

```sh
npm run race -- --live "$STAGE" "$OPENING_EQUITY"
```

This command sends orders to https://predicted.gg/v1. It checks the agent handle and refreshes equity and positions before each buy. A decline of 0.5% or more from the supplied opening value halts new buys. This guard only operates during execution. The operator controls session dates and the opening baseline.

Use a dedicated account with no pending buys. Wait for settlement of all order statuses before the next tranche. The cap excludes pending orders. IDs mf1.<commit8>.1 through .12 are deterministic. Local .race/ files reserve each stage before sending. Keep them across runs. After an interruption, reconcile accepted orders and fills before any manual recovery. The runner never retries automatically.

MIT licensed.
