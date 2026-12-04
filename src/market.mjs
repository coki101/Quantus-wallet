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