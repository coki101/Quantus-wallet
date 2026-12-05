// Public links are fixed to the published Quantus resources. Never insert an unrelated mint.
export const project = {
  name: "QUANTUS", ticker: "QTC", network: "Quantus Layer 1",
  // Official bridged QTC on Solana; verify against the published token registry.
  contractAddress: "BokbeXrEGkcCvr7nZm1Ve2hmH9rMdCt7x5JpkFoTpump",
  contractNetwork: "Solana",
  contractSource: "https://www.quantus.com/tokens/wrapped/sol/",
  coinGeckoId: "quantus",
  official: "",
  buy: "",
  whitepaper: "https://www.quantus.com/whitepaper/",
  wallet: "https://www.quantus.com/wallet/",
  explorer: "",
  market: "",
  docs: "https://docs.quantus.com/",
  nist: "https://csrc.nist.gov/pubs/fips/204/final",
  telegram: "https://t.me/quantusnetwork",
  x: "",
  discord: "https://discord.quantus.com/"
} as const;
