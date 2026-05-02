export interface KeyConfig {
  moveUp:     string;
  moveDown:   string;
  moveLeft:   string;
  moveRight:  string;
  slow:       string;
  shotA:      string;
  bomb:       string;
  rapidFire:  string;
  spreadShot: string;
}

const DEFAULT: KeyConfig = {
  moveUp:     'UP',
  moveDown:   'DOWN',
  moveLeft:   'LEFT',
  moveRight:  'RIGHT',
  slow:       'SHIFT',
  shotA:      'A',
  bomb:       'B',
  rapidFire:  'C',
  spreadShot: 'D',
};

let cached: KeyConfig | null = null;

export function getKeyConfig(): KeyConfig {
  if (cached) return cached;

  try {
    const api = (window as Window & typeof globalThis & {
      electronAPI?: { readConfig: () => { keys?: Partial<KeyConfig> } | null };
    }).electronAPI;

    const raw = api?.readConfig();
    if (raw?.keys) {
      // ファイルに書かれた値だけ上書き、残りはデフォルト
      cached = { ...DEFAULT, ...raw.keys };
      return cached;
    }
  } catch (e) {
    console.warn('KeyConfig 読み込みエラー:', e);
  }

  cached = { ...DEFAULT };
  return cached;
}

/** Phaser の KeyCode 番号を文字列名から取得する */
export function resolveKeyCode(name: string): number {
  const kc = Phaser.Input.Keyboard.KeyCodes as Record<string, number>;
  const code = kc[name.toUpperCase()];
  if (code === undefined) {
    console.warn(`未知のキー名 "${name}"。デフォルトにフォールバックします。`);
  }
  return code;
}
