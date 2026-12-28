export interface KeyConfig {
  moveUp: string;
  moveDown: string;
  moveLeft: string;
  moveRight: string;
  slow: string;
  shotA: string;
  bomb: string;
  rapidFire: string;
  spreadShot: string;
}

const DEFAULT: KeyConfig = {
  moveUp: 'UP',
  moveDown: 'DOWN',
  moveLeft: 'LEFT',
  moveRight: 'RIGHT',
  slow: 'SHIFT',
  shotA: 'A',
  bomb: 'B',
  rapidFire: 'C',
  spreadShot: 'D',
};

let cached: KeyConfig | null = null;

export function getKeyConfig(): KeyConfig {
  if (cached) return cached;

  try {
    const api = (
      window as Window &
        typeof globalThis & {
          electronAPI?: { readConfig: () => { keys?: Partial<KeyConfig> } | null };
        }
    ).electronAPI;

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

/** 操作に割り当てられたキーの KeyCode 番号を返す。未知のキー名なら既定のキーを使う */
export function resolveKeyCode(config: KeyConfig, action: keyof KeyConfig): number {
  const keyCodes = Phaser.Input.Keyboard.KeyCodes as Record<string, number | undefined>;
  // config.json は手で編集されるため、文字列以外が入っている場合もある
  const code = keyCodes[String(config[action]).toUpperCase()];
  if (code !== undefined) return code;

  console.warn(
    `${action} のキー名 "${config[action]}" は未知です。${DEFAULT[action]} を使います。`,
  );
  return keyCodes[DEFAULT[action]]!;
}
