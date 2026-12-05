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

// Retain the official mint only for distinguishing QTC from independent assets.
export const VERIFIED_QTC_MINT = "Bn9oW3GVKQdgNJG5w5P53dbuZfUtAehwFAniZYry68T8";
export function isVerifiedQtcMint(address) {
  return typeof address === "string" && address.trim() === VERIFIED_QTC_MINT;
}
// Decode base58 to check the actual 32-byte Solana public-key length.
// This is format validation, not proof that an account is a token mint.
export function isSolanaAddress(address) {
  if (typeof address !== "string") return false;
  const key=address.trim();
  const alphabet="123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(key)) return false;
  let n=0n;
  for (const c of key) n=n*58n+BigInt(alphabet.indexOf(c));
  const leading=key.match(/^1*/)[0].length;
  let bytes=0;
  while(n>0n){bytes++;n>>=8n;}
  return leading+bytes===32;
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
  if (!isSolanaAddress(mint)) throw new Error("Invalid Solana address");
  mint=mint.trim();
  if (!Array.isArray(payload)) throw new Error("Invalid pair response");
  // Only price a base asset on the requested chain, never the quote token.
  const pairs = payload.filter(p => p?.chainId === "solana" &&
    p?.baseToken?.address === mint && numberOrNull(p.priceUsd) !== null &&
    numberOrNull(p.priceUsd) >= 0);
  pairs.sort((a,b)=>(numberOrNull(b.liquidity?.usd)??0)-(numberOrNull(a.liquidity?.usd)??0));
  const pair = pairs[0];
  if (!pair) throw new Error("No priced token pair");
  const metadata=value=>typeof value==="string" ? value.trim().slice(0,100) : "";
  // DEX metadata identifies a listing; it is not an endorsement or proof of ownership.
  return {
    price:numberOrNull(pair.priceUsd), cap:numberOrNull(pair.marketCap),
    volume:numberOrNull(pair.volume?.h24), change:numberOrNull(pair.priceChange?.h24),
    timestamp:null, liquidity:numberOrNull(pair.liquidity?.usd),
    mint, name:metadata(pair.baseToken?.name), symbol:metadata(pair.baseToken?.symbol),
    source:"DEXSCREENER", scope:"SOLANA / PRIMARY POOL",
    pairAddress:typeof pair.pairAddress==="string"&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(pair.pairAddress)?pair.pairAddress:null
  };
}
export function marketAvailability(data) {
  if (!data || data.price == null) return "UNAVAILABLE";
  return [data.cap,data.volume,data.change].every(v=>v!=null) ? "AVAILABLE" : "PARTIAL DATA";
}
