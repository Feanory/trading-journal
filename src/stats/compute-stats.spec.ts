import { computeStats } from './compute-stats.js';

describe('computeStats', () => {
  it('computes the summary for +100, +50, -30', () => {
    expect(
      computeStats({
        trades: 3,
        wins: 2,
        winSum: 150,
        losses: 1,
        lossSum: -30,
      }),
    ).toEqual({
      trades: 3,
      wins: 2,
      losses: 1,
      winRate: 0.6667,
      avgWin: 75,
      avgLoss: -30,
      profitFactor: 5,
      totalPnl: 120,
      expectancy: 40,
    });
  });

  it('returns zeros, not NaN, when there are no trades', () => {
    expect(
      computeStats({ trades: 0, wins: 0, winSum: 0, losses: 0, lossSum: 0 }),
    ).toEqual({
      trades: 0,
      wins: 0,
      losses: 0,
      winRate: 0,
      avgWin: 0,
      avgLoss: 0,
      profitFactor: null,
      totalPnl: 0,
      expectancy: 0,
    });
  });

  it('profit factor is null when there are no losses', () => {
    const s = computeStats({
      trades: 2,
      wins: 2,
      winSum: 80,
      losses: 0,
      lossSum: 0,
    });
    expect(s.profitFactor).toBeNull();
    expect(s.winRate).toBe(1);
  });

  it('counts breakeven trades in the total but not as wins or losses', () => {
    const s = computeStats({
      trades: 4,
      wins: 2,
      winSum: 100,
      losses: 1,
      lossSum: -50,
    });
    expect(s.winRate).toBe(0.5);
    expect(s.expectancy).toBe(12.5);
  });

  it('only losses: profit factor 0', () => {
    const s = computeStats({
      trades: 2,
      wins: 0,
      winSum: 0,
      losses: 2,
      lossSum: -40,
    });
    expect(s.profitFactor).toBe(0);
    expect(s.avgLoss).toBe(-20);
  });
});
