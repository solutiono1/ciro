# Testnet faucet runbook

The Ciro faucet is a testnet convenience, separate from the invoice API. It
sends a fixed amount of tUSD8 and tQDAY from a dedicated treasury so a user can
try the flow without leaving the app or holding mainnet ETH.

## Treasury and amounts

- Treasury: `0x09257929772176E9c832fC8056A0d9913Ef77a13`
- Default claim: **0.2 tUSD8 + 0.01 tQDAY**
- Token: tUSD8 `0x456569838f1d43009A91ebA4263147Afd7233483`
- Network: Aevum testnet, chain 44005
- The treasury currently holds **1.8 tUSD8** and **~0.187 tQDAY**, enough for nine claims.

The endpoint is `POST /api/v1/faucet` with `{ "address": "0x…" }`.

## Limits

- **Per address:** one claim per 24 hours. This is checked against the
  treasury's tUSD8 transfer history from the Aevum explorer, so it survives
  isolate restarts. It is not only an in-memory map.
- **Global:** a two-minute throttle between treasury claims.
- **In-memory fallback:** a two-minute per-address map covers explorer outages
  and the gap before a transaction is indexed.
- **Already funded:** if the address already has the token amount and gas, the
  endpoint returns `already_funded` without sending.
- **Empty:** if the treasury lacks the token or gas, it returns `faucet_empty`.
  The UI points to the QDay Discord faucet first, then shows the treasury
  address for voluntary testnet contributions.

The on-chain/explorer history is the durable limit. A KV or D1 store would add
another dependency without improving the current testnet scale.

## Refill

Send test tUSD8 or tQDAY to the treasury address. Nothing else is required; the
endpoint reads the balances on the next request. Do not send mainnet assets.

If the treasury is empty:

1. The app shows `faucet_empty`, the QDay Discord faucet first, and the treasury address for contributions.
2. Refill the treasury from the project's test allocation.
3. Confirm the token and gas balances with the explorer.
4. Re-run a single claim from a test wallet before announcing it.

## Key handling

`CIRO_FAUCET_KEY` is a Cloudflare Pages secret for the production environment.
It is a dedicated testnet key for the faucet treasury, not the deployer key.

- It can only send fixed testnet amounts to a requested address.
- It cannot sign invoices, move user funds, or run on mainnet.
- It is never in the repository or its history.
- Rotate it by sending the remaining balance to a new treasury, updating the
  secret, and redeploying. Do not reuse the deployer key.

The invoice API remains keyless. The security review has a dated addendum for
this exception.

## Demo invoices

The public app no longer exposes a demo route. The demo invoices are open test
data only. They are not linked from the site, README, or submission copy.

Invoices **11**, **12**, and **13** are open at 0.2 tUSD8 with reference `Demo
invoice` and the demo payee `0xF69e…498C`. They expire on their due dates, so
add a new one only if a test needs it:

1. From the demo payee, create a 0.2 tUSD8 invoice with reference
   `Demo invoice` and a due date at least a year out.
2. Keep the invoice link private unless a test needs it.
3. Check the payer qualifies for the faucet (0 tUSD8) if the test is meant to
   run end to end.

v1 cannot cancel the old invoices; they stay open until their due dates. That is
acceptable testnet data. See [TEST-DATA.md](TEST-DATA.md).

## Monitoring

`node scripts/faucet-monitor.mjs` checks the treasury and the live endpoint.
It exits 0 when healthy, 1 when the balance is low or the endpoint is unhealthy,
and 2 when the check itself fails.

Defaults:

- alert below **3 claims** (0.6 tUSD8),
- alert below **0.02 tQDAY** for gas,
- the endpoint must answer `already_funded` for the treasury address.

The scheduled GitHub Action `.github/workflows/faucet-monitor.yml` runs every
six hours and on demand. A failing run notifies the repository owner by email;
the job summary shows the balances. To check by hand:

```bash
node scripts/faucet-monitor.mjs
node scripts/faucet-monitor.mjs --json
```

`CIRO_MONITOR_MIN_CLAIMS`, `CIRO_MONITOR_MIN_GAS`, `CIRO_FAUCET_ADDRESS`, and
`CIRO_RPC_URL` override the defaults. The monitor needs no secret.

Also watch `faucet_empty` and `faucet_failed` rates and explorer errors for the
claim-history check. Add them to the v2 Control Room with an empty-treasury
alert. Until then, the scheduled monitor is the alert.

## Exhausted fallback

When the treasury cannot cover a claim, the app returns `faucet_empty` and shows:

1. the [QDay Discord faucet](https://discord.gg/bYPhjmrSfK) first, where
   verified members can run `/faucet`;
2. the treasury address for anyone who wants to contribute testnet tUSD8 or
   tQDAY to refill the shared faucet.

The treasury address is only shown for `faucet_empty`. It is not shown for a
rate limit, an invalid address, or a temporary RPC failure. Never send mainnet
assets.

## Common failures

| Symptom | Cause | Action |
|---|---|---|
| `faucet_empty` | Treasury token or gas below the claim | The app shows the QDay Discord faucet first, then the treasury address for testnet contributions |
| `faucet_rate_limited` | Global two-minute throttle | Wait and retry |
| `faucet_already_claimed` | Address claimed in the last 24h | Use the QDay fallback or wait |
| `faucet_offline` | Missing/disabled key, wrong chain, no RPC | Check the Pages secret and env |
| `faucet_failed` | RPC send/receipt failure | Check treasury gas and RPC, then retry |
| Balances stale after a claim | UI refresh race | The endpoint waits for receipts; reload if an RPC read failed |
