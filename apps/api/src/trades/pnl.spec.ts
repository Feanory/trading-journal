import { calculatePnl } from './pnl.js';

describe('calculatePnl', () => {
  const base = {
    lots: 1,
    contractSize: 1,
    entryPrice: 18000,
    exitPrice: 18050,
    fees: 0,
    swap: 0,
  };

  it('LONG GER40 +50 points', () => {
    expect(calculatePnl({ ...base, side: 'LONG' }).toString()).toBe('50');
  });

  it('SHORT GER40 loses when price goes up', () => {
    expect(calculatePnl({ ...base, side: 'SHORT' }).toString()).toBe('-50');
  });

  it('GBPUSD 0.5 lots, fees and negative swap', () => {
    const pnl = calculatePnl({
      side: 'LONG',
      lots: 0.5,
      contractSize: 100000,
      entryPrice: 1.271,
      exitPrice: 1.2735,
      fees: 3.5,
      swap: -1.2,
    });
    expect(pnl.toString()).toBe('120.3');
  });

  it('decimal math stays exact', () => {
    const pnl = calculatePnl({
      ...base,
      side: 'LONG',
      entryPrice: 0.1,
      exitPrice: 0.3,
      fees: 0.1,
    });
    expect(pnl.toString()).toBe('0.1');
  });
});
