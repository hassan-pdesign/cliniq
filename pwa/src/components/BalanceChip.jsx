import React from 'react';

export default function BalanceChip({ amount }) {
  const n = Number(amount) || 0;
  let cls = 'chip chip-success';
  if (n >= 10000) cls = 'chip chip-danger';
  else if (n > 0)  cls = 'chip chip-warning';

  if (n === 0) return <span className={cls}>Settled</span>;
  return <span className={cls}>₹{n.toLocaleString('en-IN')}</span>;
}
