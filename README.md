# Numpay Transaction Explainer

**Runnable developer demo · v0.1.0 · MIT**

A read-only Base receipt decoder. Explanations are derived from validated native USDC Transfer events, not generated guesses.

![Demo screenshot](docs/screenshot.png)

## Run locally

Requires Node.js 22.12+ (Node 24 recommended). No production Numpay account is needed.

```bash
git clone https://github.com/NumPay-Payments/numpay-transaction-explainer.git
cd numpay-transaction-explainer
npm start
```

Open http://localhost:3000. Use `PORT=3001 npm start` to change the port.

## What you can try

- Read a real transaction hash on Base mainnet.
- Decode every native USDC transfer in a receipt, including smart-account transactions.
- Distinguish confirmed, reverted and unknown/pending results.
- Try an explicit sample without RPC access.

## Example

```text
Sample receipt → 25.500000 USDC from 0x111…111 to 0x222…222.
```

## Validation

```bash
npm test
```

## Data source and limits

Uses `eth_getTransactionReceipt` on Base. Set `BASE_RPC_URL` for your own trusted Base endpoint. Public RPC availability and rate limits may vary. There is no email/phone reverse lookup and no claim of transaction anonymity. The explanation engine is deterministic; it does not require an LLM. Native USDC addresses are documented by [Circle](https://developers.circle.com/stablecoins/usdc-contract-addresses). Other assets and cross-chain settlement are not decoded.

## Scope

This repository is an independent example, not a production Numpay integration or a claim that an experimental feature is live in the Numpay app. No production customer records are included. Review inputs before taking any financial action outside the demo.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md). [MIT licensed](LICENSE).
