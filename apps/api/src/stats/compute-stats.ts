export interface StatsInput {
  trades: number; // all closed trades, breakeven included
  wins: number; // count of trades with pnl > 0
  winSum: number; // sum of their pnl (positive)
  losses: number; // count of trades with pnl < 0
  lossSum: number; // sum of their pnl (negative)
}

const ratio = (a: number, b: number) => (b === 0 ? 0 : a / b);
const round = (n: number, digits = 2) =>
  Math.round(n * 10 ** digits) / 10 ** digits;

export function computeStats(i: StatsInput) {
  const totalPnl = i.winSum + i.lossSum;

  return {
    trades: i.trades,
    wins: i.wins,
    losses: i.losses,
    winRate: round(ratio(i.wins, i.trades), 4),
    avgWin: round(ratio(i.winSum, i.wins)),
    avgLoss: round(ratio(i.lossSum, i.losses)),
    // No losses: profit factor is "infinite", which JSON can't hold.
    profitFactor:
      i.lossSum === 0 ? null : round(i.winSum / Math.abs(i.lossSum)),
    totalPnl: round(totalPnl),
    expectancy: round(ratio(totalPnl, i.trades)),
  };
}
