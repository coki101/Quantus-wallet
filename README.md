# Quantum Research Desk

Independent research interface about Quantus (QTC). Not affiliated with the Quantus team.

## Run locally
Requires Node.js 20.19+ or 22.12+.
```sh
npm install
npm run dev
npm run build
npm run preview
```
Vite: http://localhost:5173. Run `npm test` for data and qubit checks, `npm run typecheck` for TypeScript.

## Features
Responsive React/TypeScript interface, interactive Canvas field, original vector identity, external QTC trading route published by Quantus, native-chain CA explanation, live public CoinGecko data with missing-value handling, algorithm checker, qubit rotation tool and documented external links. No wallet connection or personal data collection.

## Render
Create a Static Site linked to the main branch. Build command: `npm install --no-audit --no-fund && npm run build`. Publish directory: `dist`. No secrets required. A public browser API may rate-limit requests; the page shows an unavailable status instead of inventing data.

## Sources
- https://www.quantus.com/
- https://www.quantus.com/whitepaper/
- https://csrc.nist.gov/pubs/fips/204/final
- https://www.coingecko.com/en/coins/quantus

The QTC native asset is not represented as an unrelated Solana mint. All market and wallet operations take place on external websites. The site does not claim to implement Quantus cryptography.
