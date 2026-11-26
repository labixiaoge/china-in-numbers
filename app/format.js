// format.js — number formatting and the CNY / USD switcher.
//
// All money in data.js is stored in yuan. The switcher converts at the 2024
// annual average rate (¥7.12 per US$) and every converted figure is marked
// as converted in the UI, so a reader never mistakes a conversion for a
// published dollar figure.

import { META } from './data.js';

export const state = {
  currency: 'CNY', // 'CNY' | 'USD'
};

export function setCurrency(c) {
  state.currency = c === 'USD' ? 'USD' : 'CNY';
}

export function isUSD() {
  return state.currency === 'USD';
}

// 134908.4 (¥ bn) -> "¥134.91 trn" in CNY, "$18.95 trn" in USD.
export function moneyBn(bn, decimals = 2) {
  if (isUSD()) {
    const usd = bn / META.cnyPerUsd;
    return usd >= 1000
      ? '$' + (usd / 1000).toFixed(decimals) + ' trn'
      : '$' + usd.toFixed(0) + ' bn';
  }
  return bn >= 1000
    ? '¥' + (bn / 1000).toFixed(decimals) + ' trn'
    : '¥' + bn.toLocaleString('en-US') + ' bn';
}

// 95749 (¥ per person) -> "¥95,749" / "$13,448".
export function moneyPerPerson(yuan) {
  if (isUSD()) return '$' + Math.round(yuan / META.cnyPerUsd).toLocaleString('en-US');
  return '¥' + yuan.toLocaleString('en-US');
}

export function moneyYuan(yuan) {
  return moneyPerPerson(yuan);
}

// 43.8 (¥ trn) -> "¥43.8 trn" in CNY, "$6.15 trn" in USD.
export function moneyTrn(trn, decimals = 1) {
  if (isUSD()) return '$' + (trn / META.cnyPerUsd).toFixed(2) + ' trn';
  return '¥' + trn.toFixed(decimals) + ' trn';
}

// Format one DEMAND row by its kind ('bn' | 'trn' | 'perPerson').
export function demandValue(d) {
  if (d.kind === 'trn') return moneyTrn(d.value);
  if (d.kind === 'perPerson') return moneyPerPerson(d.value);
  return moneyBn(d.value);
}

// Plain thousands separator, e.g. 140828 -> "140,828".
export function num(n) {
  return n.toLocaleString('en-US');
}

// 140828 (in units of 10,000 people) -> "1,408.28 m".
export function millionsOfPeople(unitsOf10k) {
  return (unitsOf10k / 100).toFixed(2).replace(/\.?0+$/, '') + ' m';
}

export function pct(v, decimals = 1) {
  return (v > 0 ? '+' : '') + v.toFixed(decimals) + '%';
}

export function pp(v) {
  return (v > 0 ? '+' : '') + v.toFixed(2) + ' pp';
}

export function perMille(v) {
  return (v > 0 ? '+' : '') + v.toFixed(2) + '‰';
}

// Escape text that came from data before it is interpolated into HTML.
export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
