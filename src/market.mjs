// Reject missing, nonnumeric and nonfinite fields; zero remains a valid value.
export function parseMarket(payload) {
  const p = payload?.quantus;
  if (!p || typeof p !== "object") throw new Error("Market asset unavailable");
  const read = key => typeof p[key] === "number" && Number.isFinite(p[key]) ? p[key] : null;
  const data = {price:read("usd"), cap:read("usd_market_cap"), volume:read("usd_24h_vol"), change:read("usd_24h_change"), timestamp:read("last_updated_at")};
  if (data.price === null) throw new Error("Price unavailable");
  return data;
}
export function usd(value) {
  if (value === null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:Math.abs(value)<1?8:2}).format(value);
}
export function probabilities(angle) {
  const p1 = Math.sin(angle*Math.PI/360)**2;
  return [1-p1,p1];
}

// The official registry identifies this exact wrapped QTC mint. Fail closed on a mismatch.
export const VERIFIED_QTC_MINT = "Bn9oW3GVKQdgNJG5w5P53dbuZfUtAehwFAniZYry68T8";
export function isVerifiedQtcMint(address) {
  return typeof address === "string" && address.trim() === VERIFIED_QTC_MINT;
}
function numberOrNull(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}
export function parseSolanaMarket(payload, mint) {
  if (!isVerifiedQtcMint(mint)) throw new Error("Unverified QTC mint");
  if (!Array.isArray(payload)) throw new Error("Invalid pair response");
  // Only price a base asset on the requested chain, never the quote token.
  const pairs = payload.filter(p => p?.chainId === "solana" &&
    p?.baseToken?.address === mint && numberOrNull(p.priceUsd) !== null &&
    numberOrNull(p.priceUsd) >= 0);
  pairs.sort((a,b)=>(numberOrNull(b.liquidity?.usd)??0)-(numberOrNull(a.liquidity?.usd)??0));
  const pair = pairs[0];
  if (!pair) throw new Error("No priced QTC pair");
  return {
    price:numberOrNull(pair.priceUsd), cap:numberOrNull(pair.marketCap),
    volume:numberOrNull(pair.volume?.h24), change:numberOrNull(pair.priceChange?.h24),
    timestamp:null, liquidity:numberOrNull(pair.liquidity?.usd),
    source:"DEXSCREENER", scope:"SOLANA / PRIMARY POOL",
    pairAddress:typeof pair.pairAddress==="string"&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(pair.pairAddress)?pair.pairAddress:null
  };
}
export function marketAvailability(data) {
  if (!data || data.price == null) return "UNAVAILABLE";
  return [data.cap,data.volume,data.change].every(v=>v!=null) ? "AVAILABLE" : "PARTIAL DATA";
}
