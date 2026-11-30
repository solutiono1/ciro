<div align="center">

<img src="docs/screens/landing.png" width="880" alt="Ciro - a stablecoin invoice that will not pay the wrong name" />

# Ciro

**A stablecoin invoice that will not pay the wrong name.**

The amount is locked by the invoice. The payer's only decision is the name they were told.
The contract settles only when that name matches the name registered when the invoice was created.
A close name or an unknown name shows no pay button and moves no funds.

[ciro-a9s.pages.dev](https://ciro-a9s.pages.dev) · [GitHub](https://github.com/solutiono1/ciro)

Live on QDay Aevum testnet (chain 44005) · Ciro `0x4AceB37ecAce160B4363111460020c2d088C529C` · Fee 0 · [Source verified](https://explorer-test.qday.info/address/0x4AceB37ecAce160B4363111460020c2d088C529C?tab=contract)

</div>

---

## Demo

[Watch the 1:51.6 narrated walkthrough on YouTube](https://youtu.be/8hHvHefByuo). It shows the taken-name refusal with suggestions, the 0.2 tUSD8 payment, the on-chain receipt, the developers page, and the then-public Control Room. The landing loops the backed app-flow cut, muted. A 23-second supplement covers the in-app faucet, copy buttons, receipt CSV/print, and disconnect: [ciro-v1-supplement.mp4](https://ciro-a9s.pages.dev/media/ciro-v1-supplement.mp4).

Try the open demo: [ciro-a9s.pages.dev/#/demo](https://ciro-a9s.pages.dev/#/demo). The link follows the newest open 0.2 tUSD8 demo invoice.

The Control Room, name directory, and operations console are bundled in the repo but disconnected from the public site for the retake. Their API routes require `CIRO_ADMIN_TOKEN`; without the secret they return 404.

The screenshots are from the live Aevum deployment (chain 44005). The transactions in the proof table are from it.

## Aevum Builder Challenge

Ciro is built for the Aevum Builder Challenge #1 in **Invoice Payments** and **Confirmation of Payee**. The submission copy, judge test script, and checklist are in [docs/submission/DORAHACKS.md](docs/submission/DORAHACKS.md).

If you invoice in stablecoins and want a testnet pilot, open a [pilot request](https://github.com/solutiono1/ciro/issues/new?template=pilot.yml). The go-to-market and pilot plan is in [docs/growth/GTM.md](docs/growth/GTM.md). No design partners or real volume yet; the plan is the next step.

---

## The idea

A stablecoin transfer carries a sender, a receiver, and an amount. It does not carry the invoice, it does not check the name the payer was given, and it leaves no receipt an accountant can file. When the amount is short, the name is wrong, or the payment is late, a person repairs it by hand. The transfer is final.

Ciro makes the name the check. The payee registers a name and creates an invoice with a locked amount, a reference, a due time, and a network. The payer opens the link and types the name they were told. The contract compares the folded name to the snapshot on the invoice. Exact settles. Close and unknown do not.

The chain is the record. The API reads it and prepares unsigned transactions. Only the payer's wallet signs, or the CLI with a local key. Ciro never holds a key and never holds funds.

## How it works

1. **Register a name.** The payee publishes the name they want to be paid under. It is folded, so capitals and extra spaces still match.
2. **Create an invoice.** Amount, reference, and due time. The name, amount, due time, and network are locked on the invoice.
3. **Pay the name.** The payer opens the link, types the name, and signs. The contract settles only on an exact match.
4. **Keep the receipt.** Amount, payer, payee name, network, transaction hash, and time. The screenshot an accountant gets.

## Why a name

A wallet address is easy to copy wrong and hard to check. A registered name is something two people can agree on out loud. Ciro treats the name as the check, not as a label.

<div align="center">
<img src="docs/screens/pay.png" width="880" alt="Ciro pay screen - the amount is locked and the name is the only input" />
</div>

| Result | What the payer sees | Button |
|---|---|---|
| Exact | The name matches the invoice | Pay the exact amount |
| Close | Initials and word count match, length within two characters | No pay button |
| Unknown | Not the registered name | No pay button |

## Dashboard

The payee's dashboard is the invoices they can collect and the receipts that came back. There is no fake portfolio balance. The only balances live under Wallet, and they are the wallet's own tUSD8 and tQDAY.

<div align="center">
<img src="docs/screens/dashboard.png" width="880" alt="Ciro dashboard - open invoices and latest receipts" />
</div>

## Receipt

The receipt is the record. It carries the amount, the payer, the payee name, the reference, the network, and a link to the transaction on the explorer.

<div align="center">
<img src="docs/screens/receipt.png" width="880" alt="Ciro receipt - amount, payer, payee name, and transaction" />
</div>

Download the receipt as CSV or print it from the receipt page. The file contains the invoice, payee, payer, amount, fee, reference, paid time, network, and transaction hash. It is generated in the browser; the API is not involved.

## Build on it

The API, CLI, MCP, and SDK are built and published. Every write returns an unsigned transaction; the caller signs.

```bash
npm i @getciro/sdk
npm i -g @getciro/cli
npx @getciro/mcp
```

```js
import { createClient } from "@getciro/sdk";

const ciro = createClient({ apiUrl: "https://ciro-a9s.pages.dev/api" });
const invoice = await ciro.invoice(1);
const tx = await ciro.preparePay(1, "Elena Rossi"); // unsigned; you sign it
```

Published packages:

| Package | What it is |
|---|---|
| [`@getciro/sdk`](https://www.npmjs.com/package/@getciro/sdk) | Typed client of the API. No wallet. |
| [`@getciro/cli`](https://www.npmjs.com/package/@getciro/cli) | The `ciro` terminal tool. Signs locally with your key file. |
| [`@getciro/mcp`](https://www.npmjs.com/package/@getciro/mcp) | MCP server for agents. Prepares payments; never signs. |

The live API URL, the two contract addresses, and every package command are on the [developers page](https://ciro-a9s.pages.dev/#/developers). It reads without a wallet.

<div align="center">
<img src="docs/screens/docs.png" width="880" alt="Ciro docs - API, CLI, MCP, SDK, contract, and network" />
</div>

## Architecture

```mermaid
flowchart LR
  Payee[Payee wallet] -->|register, create| Ciro[(Ciro contract)]
  Payer[Payer wallet] -->|approve, pay exact name| Ciro
  Ciro -->|tUSD8 net of fee| Payee
  Ciro -->|Registered, InvoiceCreated, Paid| API[HTTP API]
  API --> Web[Web app]
  API --> CLI[CLI]
  API --> MCP[MCP server]
  API --> SDK[SDK]
  Web -->|unsigned transaction| Payer
  CLI -->|signed transaction| Ciro
  MCP -->|unsigned transaction| Caller[Agent or caller]
```

| Package | What it is |
|---|---|
| `contracts/` | `Ciro` (Solidity, Shanghai) holds payees, invoices, and allowances. `MockUSD8` is a local test token. |
| `packages/api` | HTTP API over `/v1`. Reads the chain and returns unsigned transactions. The invoice API holds no key; the separate testnet faucet has a dedicated testnet-only key. |
| `packages/cli` | The `ciro` binary. Signs locally with a key file and refuses a close name before it signs. |
| `packages/sdk` | `@getciro/sdk`, the typed client of the API. No wallet. |
| `packages/mcp` | An MCP server. Prepares payments; never signs. |
| `web/` | The web app. Vite and vanilla JS, built on the Maren Finance design system. |
| `packages/shared` | Name folding and money formatting, shared by the API and the tests. |

The chain is the source of truth. The API reads it and prepares calls; only a wallet or the CLI signs.

## API

| Method | Route | |
|---|---|---|
| GET | `/v1/meta` | chain, token, contract, fee |
| GET | `/v1/invoices/:id` | one invoice |
| POST | `/v1/invoices/:id/check` | compare a name to the invoice snapshot |
| GET | `/v1/receipts/:id` | one receipt |
| GET | `/v1/payees/:address` | registered name |
| GET | `/v1/payees/:address/invoices` | invoices by payee |
| GET | `/v1/payees/:address/allowances` | allowances by payee |
| GET | `/v1/payers/:address/receipts` | receipts by payer |
| POST | `/v1/check` | compare a name to the current registration |
| POST | `/v1/tx/register` | unsigned register |
| POST | `/v1/tx/invoice` | unsigned create |
| POST | `/v1/tx/pay` | unsigned pay |
| POST | `/v1/tx/pay-from-allowance` | unsigned allowance pay |
| POST | `/v1/tx/allow` | unsigned allowance |
| POST | `/v1/tx/revoke` | unsigned revoke |
| POST | `/v1/faucet` | request testnet tUSD8 + gas from the Ciro faucet |
| POST | `/v1/tx/faucet` | unsigned local-test mint |

Writes return `{ chainId, to, data, value, summary }` for the caller to sign. Errors are stable codes such as `name_mismatch`, `already_paid`, and `past_due`.

## CLI

Install with `npm i -g @getciro/cli` (or run `npx @getciro/cli`).

```bash
ciro register "Elena Rossi"
ciro invoice --amount 100 --reference "March design" --due 2026-12-01
ciro check --payee 0x... --name "Elena Rossi"
ciro pay 4 --name "Elena Rossi"
ciro receipt 4
```

Config lives at `~/.ciro/config.json` or the path in `CIRO_CONFIG`. The key file is mode `0600` and is never printed. The CLI signs and broadcasts itself; the API never sees the key.

## MCP

The MCP server exposes the same reads and prepares a payment. It does not sign.

```bash
CIRO_API_URL=http://127.0.0.1:8787 npx @getciro/mcp
```

From the repo, the same server is `node packages/mcp/bin/ciro-mcp.js`.

Tools: `ciro_check`, `ciro_prepare_invoice`, `ciro_prepare_pay`, `ciro_receipt`. A close or unknown name returns no transaction.

See [examples/mcp-agent.mjs](examples/mcp-agent.mjs) for a real agent session against the live API. It checks a name, prepares an invoice, prepares a payment, and reads a receipt. It never receives a key and never signs. The transcript is in [examples/README.md](examples/README.md).

## Quickstart

```bash
npm install
cd contracts && forge test && cd ..
npm test
```

Run the web app and API locally:

```bash
npm run dev -w @getciro/web       # web app on Vite
npm start -w @getciro/api         # API; set CIRO_RPC_URL, CIRO_ADDRESS, CIRO_CHAIN_ID
```

## Testnet faucet

Ciro includes a testnet-only faucet so a new user or judge can try the full flow without leaving the app or holding mainnet ETH. It sends **0.2 tUSD8 + 0.01 tQDAY** from a dedicated treasury. One claim per address per 24 hours, with a 2-minute global throttle. The claim history is read from the explorer, so the limit survives restarts.

<div align="center">

<img src="docs/screens/faucet-entry.png" width="860" alt="Ciro Docs network section with Add Aevum to wallet and Get test tUSD8 buttons" />

<sub>Docs: add Aevum, then request test funds without a redirect.</sub>

<br /><br />

<img src="docs/screens/faucet-sent.png" width="860" alt="Ciro faucet confirmation showing 0.2 tUSD8 and 0.01 tQDAY sent with explorer links" />

<sub>The confirmation names the amount and links both testnet transactions.</sub>

</div>

**If it is empty.** The app points to the [QDay Discord faucet](https://discord.gg/bYPhjmrSfK) first. It then shows the treasury address for anyone who wants to help refill the shared testnet faucet. The contribution step is optional; the QDay faucet is the fallback.

**What it does not do.** It is not a bridge, a mint, or a general token source. It takes no fee, needs no API key, and cannot move user funds. It only runs on Aevum testnet. The invoice API remains keyless.

Treasury: `0x09257929772176E9c832fC8056A0d9913Ef77a13`. Refill it only with testnet tUSD8 or tQDAY.

The faucet key is a Cloudflare secret (`CIRO_FAUCET_KEY`). Never commit it. It can only send the fixed testnet claim and cannot sign invoices or touch user funds.

Ops runbook: [docs/operations/FAUCET.md](docs/operations/FAUCET.md).

## Configuration

| Where | Variable | Purpose |
|---|---|---|
| API | `CIRO_RPC_URL` | Aevum RPC endpoint. Required. |
| API | `CIRO_ADDRESS` | Ciro contract address. Required. |
| API | `CIRO_CHAIN_ID` | Expected chain ID. Defaults to `44005`. |
| API | `CIRO_START_BLOCK` | First block scanned for events. Defaults to `0`; set it to the deploy block on a long chain. |
| API | `CIRO_EXPLORER_URL` | Optional Blockscout URL. When set, receipts, names, and stats use the explorer's indexed logs instead of one RPC call per 1,000 blocks. |
| API | `CIRO_STATS` | Optional Cloudflare KV binding. Stores short-lived request metadata (path, status, latency, error code) for the Control Room. It never stores invoice data; the API works without it. |
| API | `CIRO_ADMIN_TOKEN` | Optional secret. Enables the bundled admin routes (`/v1/names`, `/v1/stats`, `/v1/diagnostics`) with `Authorization: Bearer <token>`. Without it those routes return 404. |
| API | `PORT` | HTTP port. Defaults to `8787`. |
| API | `HOST` | Bind address. Defaults to `127.0.0.1`; the container sets `0.0.0.0`. |
| Web | `VITE_API_URL` | API base URL baked into the build. |
| Web | `VITE_RPC_URL` | Chain RPC used for balances and receipts. |
| Contracts | `CIRO_TOKEN` | tUSD8 address passed to the constructor. |
| Contracts | `CIRO_FEE_RECIPIENT` | Fee receiver passed to the constructor. |
| Contracts | `CIRO_FEE_BPS` | Fee in basis points, `0` to `100`. This deployment uses `0`. |
| CLI | `CIRO_CONFIG` | Config path. Defaults to `~/.ciro/config.json`. |
| Faucet | `CIRO_FAUCET_KEY` | Dedicated testnet treasury key for `/v1/faucet`. Cloudflare secret; never commit it. |
| Faucet | `CIRO_FAUCET_TOKEN_AMOUNT` | Optional tUSD8 base units per claim. Defaults to `200000` (0.2), capped at 1.0. |
| Faucet | `CIRO_FAUCET_GAS_AMOUNT` | Optional tQDAY wei per claim. Defaults to `0.01`. |

## Tests

- `cd contracts && forge test` - 20 passed.
- `npm test` - shared, API, CLI, MCP, and web unit tests.
- `npm run e2e -w @getciro/web` - the pay flow and the public pages. A close name has no pay button; an exact name pays.

## On-chain proof

Ciro is deployed on QDay Aevum testnet at `0x4AceB37ecAce160B4363111460020c2d088C529C`, settling in tUSD8 (`0x456569838f1d43009A91ebA4263147Afd7233483`) with a zero fee.

| What | Transaction |
|---|---|
| Deploy | [`0x48cb3cd4`](https://explorer-test.qday.info/tx/0x48cb3cd4640ac251430de2f71fbcf8559236ab8cd3947c37c7ac5a872d0a8b6e) |
| Register "Elena Rossi" | [`0x06b493b2`](https://explorer-test.qday.info/tx/0x06b493b2a5e74087eef3b114a98ee6be6a5d4ca4ad9deb5da996b31e303f07aa) |
| Create invoice 8 | [`0x7ba8b7f4`](https://explorer-test.qday.info/tx/0x7ba8b7f46a5d2ef0112dca53548d24203df1385dfd4fe26eed02fce145bf8d91) |
| Exact name pays invoice 8 | [`0x003e61d3`](https://explorer-test.qday.info/tx/0x003e61d3f9f802792a25f5720b039d31d9bec7dcc29343a49c948f5134f396cd) |

The close-name refusal is shown in the demo and covered by `CiroAudit.t.sol`; a refused payment reverts and moves no funds.

## Known limits

- tUSD8 has 6 decimals. The API and web format base units with that assumption.
- Name folding is ASCII-only. Characters outside `a-z`, `0-9`, and spaces are dropped before matching. The app and API reject non-ASCII registrations; a direct contract call can still make one, and the app will not pay it.
- A name is a confirmation check. The app keeps one current owner per folded name for new registrations and refuses a duplicate with suggestions. The v1 contract stores a name per address but cannot enforce global uniqueness, so a direct contract call can still duplicate one; build-period duplicates already on chain stay there but are hidden from the directory. v2 moves the rule into the contract. The pay page and receipt always show the payee address.
- Only a registered payee can create an invoice, so a payment always goes to a name registered on Ciro. The pay page checks the name snapshot stored on that invoice.
- The allowance cap limits `payFromAllowance`. A spender can always pay with `pay` from its own wallet, so the cap is a budget control, not a hard wallet limit.
- There is no cancel or void in v1. An invoice stays payable until its due time; use a short due date for a typo. v2 adds payee-only cancel/void.
- Invoice memos and payee names are public on chain.
- Aevum tUSD8 has no public mint. The contract has no faucet. Ciro runs a separate small testnet faucet with a dedicated treasury; it sends a fixed tUSD8 and tQDAY amount from inside the app. If that treasury is empty, the app points to the QDay Discord faucet first, then shows the treasury address for voluntary testnet contributions.
- Invoice and receipt lists cap at 100 rows. There is no indexer; the API scans contract events from `CIRO_START_BLOCK`.
- The invoice API runs as a Cloudflare Pages Function. Reads call the RPC and return JSON; writes return an unsigned transaction. There is no database because the chain is the record, and no key because the API never signs. The only keyed endpoint is the separate testnet faucet.
- The v1 contract is immutable. A fee change or a logic change needs a new deployment; the app-level name rule becomes an on-chain rule in v2.
- A canonical ERC-8004 registry was not deployed on Aevum at build time. Ciro implements confirmation of payee natively (name hash, initials, word count, length, invoice snapshot, exact match). A v2 adapter reads the canonical registry when it exists.

## Roadmap

- Publish the audit report and add invariant and fuzz tests for name folding, allowance accounting, and fee rounding.
- Replace the event scan with an indexer so receipts load in one query and invoice lists paginate.
- Add a small configurable settlement fee on mainnet, with the zero-fee testnet deployment kept as the reference.
- Add session keys and per-invoice spend caps for agent payments, so an MCP client can prepare a payment under a bounded authority.
- Ship a hosted invoice dashboard for small teams, with the SDK and CLI as the integration path.

Revenue comes from the settlement fee on paid invoices. Reads, the SDK, and the CLI stay free. The first distribution is QDay builders and small agencies that invoice in stablecoins; the SDK and MCP are the path into agent workflows.

The founder memo on the payment flow, business model, risks, and mainnet readiness is in [docs/product/BUSINESS.md](docs/product/BUSINESS.md).

The full v2 plan, including the Control Room (public stats and an internal operations console), account deletion, pause and suspension, the indexer, the fee, and the mainnet path, is in [docs/product/V2_PLAN.md](docs/product/V2_PLAN.md).

## Security

The first review is in [docs/security/REVIEW.md](docs/security/REVIEW.md). It records the scope, the four independent review lanes, the findings, the fixes, the residual risks, and the v2 items. The contract has no Critical or High finding. Two client trust findings were fixed: the pay page now reads the invoice and the name check from the chain, and every returned transaction is decoded against the pinned contract, token, chain, invoice, name, and amount before the wallet signs.

- Non-custodial for invoices. The invoice API and MCP never hold a key; only the wallet or the CLI signs a payment. The separate testnet faucet has a dedicated testnet-only key that can only send fixed faucet amounts.
- The contract enforces the exact amount, the exact name, and the due time.
- Allowances are capped and revocable, and a spender can only pay that payee's invoices.
- The in-app faucet is a local-test convenience. On Aevum, tUSD8 comes from the QDay faucet; if the site says not eligible, use the QDay Discord `#faucet` channel.
- The repository contains no real keys. The only key material is Anvil's published development mnemonic in `packages/api/support/fixture.js`; it is unfunded, local-test-only, and never used on Aevum. The deployer and demo keys live outside the repo and are gitignored.

## License

MIT. See [LICENSE](LICENSE).
