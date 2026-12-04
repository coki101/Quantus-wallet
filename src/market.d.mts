export type Market = {price:number|null;cap:number|null;volume:number|null;change:number|null;timestamp:number|null};
export function parseMarket(payload:unknown):Market;
export function usd(value:number|null):string;
export function probabilities(angle:number):[number,number];