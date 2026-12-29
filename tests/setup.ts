import { vi } from 'vitest';
import 'vitest-canvas-mock';

// jsdom は画像を読み込まないため、Phaser の初期画像がいつまでも準備完了にならない。
// src を設定したら読み込めたことにする。
Object.defineProperty(HTMLImageElement.prototype, 'src', {
  set() {
    queueMicrotask(() => this.onload?.(new Event('load')));
  },
});

// jsdom に無い機能を Phaser が起動時に呼ぶため、何もしない関数にして警告を防ぐ
vi.spyOn(window, 'focus').mockImplementation(() => {});
vi.spyOn(window.HTMLMediaElement.prototype, 'canPlayType').mockReturnValue('');
