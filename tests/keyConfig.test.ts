import Phaser from 'phaser';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { KeyConfig } from '../src/config/KeyConfig';

const { KeyCodes } = Phaser.Input.Keyboard;
const electron = window as unknown as { electronAPI?: { readConfig: () => unknown } };

/** 読み込んだ設定は使い回されるため、毎回モジュールごと読み直す */
async function load(readConfig?: () => unknown) {
  vi.resetModules();
  electron.electronAPI = readConfig && { readConfig };
  return import('../src/config/KeyConfig');
}

beforeEach(() => void vi.spyOn(console, 'warn').mockImplementation(() => {}));
afterEach(() => delete electron.electronAPI);

it('設定ファイルに書かれたキーだけを既定値から置き換える', async () => {
  const { getKeyConfig } = await load(() => ({ keys: { bomb: 'X' } }));
  expect(getKeyConfig()).toMatchObject({ bomb: 'X', shotA: 'A', moveUp: 'UP' });
});

it.each([
  ['ブラウザで動かしている', undefined],
  ['設定ファイルがない', () => null],
  ['keys がない', () => ({})],
  [
    '読み込みに失敗した',
    () => {
      throw new Error('壊れた JSON');
    },
  ],
])('%s場合は既定のキーを使う', async (_name, readConfig) => {
  const { getKeyConfig } = await load(readConfig);
  expect(getKeyConfig().bomb).toBe('B');
});

it('設定ファイルは一度だけ読む', async () => {
  const readConfig = vi.fn(() => ({ keys: {} }));
  const { getKeyConfig } = await load(readConfig);
  getKeyConfig();
  getKeyConfig();
  expect(readConfig).toHaveBeenCalledOnce();
});

it.each([
  ['X', KeyCodes.X],
  ['space', KeyCodes.SPACE],
  ['存在しないキー', KeyCodes.B],
  [5, KeyCodes.B],
  [null, KeyCodes.B],
])('ボムのキー名が %s なら KeyCode は %i', async (name, expected) => {
  const { resolveKeyCode } = await load();
  expect(resolveKeyCode({ bomb: name } as unknown as KeyConfig, 'bomb')).toBe(expected);
});
