export type Market = {price:number|null;cap:number|null;volume:number|null;change:number|null;timestamp:number|null};
export function parseMarket(payload:unknown):Market;
export function usd(value:number|null):string;
export function probabilities(angle:number):[number,number];
export type SolanaMarket = Market & {liquidity:number|null;source:"DEXSCREENER";scope:string;pairAddress:string|null};
export const VERIFIED_QTC_MINT:string;
export function isVerifiedQtcMint(address:unknown):boolean;
export function parseSolanaMarket(payload:unknown,mint:string):SolanaMarket;
export function marketAvailability(data:Market|null):"AVAILABLE"|"PARTIAL DATA"|"UNAVAILABLE";
