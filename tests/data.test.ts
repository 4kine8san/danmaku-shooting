import { describe, expect, it } from 'vitest';
import { GAME_WIDTH } from '../src/constants';
import { STAGES } from '../src/data/stages';
import { BOSS_SPAWN_TIME, STAGE_WAVES } from '../src/data/waves';

it('すべてのステージに敵の出現表がある', () => {
  expect(STAGES.map((s) => s.stage)).toEqual([1, 2, 3, 4, 5]);
  expect(STAGE_WAVES).toHaveLength(STAGES.length);
});

describe.each(STAGES)('ステージ $stage', ({ stage, bossPhases }) => {
  const waves = STAGE_WAVES[stage - 1];

  // 先頭から順に取り出すため、順序が崩れると後ろの敵の出現が遅れる
  it('敵は出現時刻の順に並び、ボスより前に出る', () => {
    const times = waves.map((w) => w.time);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(times.at(-1)).toBeLessThan(BOSS_SPAWN_TIME);
  });

  it('敵は画面の幅の中に出る', () => {
    expect(waves.filter((w) => w.x <= 0 || w.x >= GAME_WIDTH)).toEqual([]);
  });

  // 上から順に「残り HP の割合 > 閾値」を調べるため、降順で 0 に終わる必要がある
  it('ボスの形態は HP の閾値が大きい順で、最後は 0', () => {
    const thresholds = bossPhases.map((p) => p.hpThreshold);
    expect(thresholds).toEqual([...thresholds].sort((a, b) => b - a));
    expect(thresholds.at(-1)).toBe(0);
    expect(bossPhases.every((p) => p.patterns.length > 0)).toBe(true);
  });
});
