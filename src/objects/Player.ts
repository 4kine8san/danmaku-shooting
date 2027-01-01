import Phaser from 'phaser';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  PLAYER_SPEED,
  PLAYER_FOCUS_SPEED,
  PLAYER_SHOT_DAMAGE,
  PLAYER_MAX_LIVES,
  PLAYER_MAX_BOMBS,
  PLAYER_INVINCIBLE_DURATION,
  DEPTH,
} from '../constants';
import { KeyConfig, resolveKeyCode } from '../config/KeyConfig';

// 各ショットの発射間隔 (ms)
const INTERVAL_C = 45; // rapidFire（shotA の自動連射）
const INTERVAL_D = 2000; // 円形ショット（チャージ時間）

export class Player {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private scene: Phaser.Scene;
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };
  private shiftKey: Phaser.Input.Keyboard.Key;
  private aKey: Phaser.Input.Keyboard.Key;
  private bKey: Phaser.Input.Keyboard.Key;
  private cKey: Phaser.Input.Keyboard.Key;
  private dKey: Phaser.Input.Keyboard.Key;

  shots: Phaser.Physics.Arcade.Group;

  lives: number = PLAYER_MAX_LIVES;
  bombs: number = PLAYER_MAX_BOMBS;
  score: number = 0;
  chain: number = 0;
  maxChain: number = 0;
  chainTimer: number = 0;
  private readonly CHAIN_TIMEOUT = 3000;

  private timerC = 0;
  private timerD = 0;
  private invincibleTimer = 0;
  isInvincible = false;
  isAlive = true;
  isBombing = false;
  private bombTimer = 0;
  private readonly BOMB_DURATION = 3000;

  private hitboxGraphic: Phaser.GameObjects.Rectangle | null = null;
  private chargeGraphic: Phaser.GameObjects.Arc | null = null;

  constructor(scene: Phaser.Scene, keyConfig: KeyConfig) {
    this.scene = scene;
    this.sprite = scene.physics.add.sprite(GAME_WIDTH / 2, GAME_HEIGHT - 80, 'player');
    this.sprite.setDisplaySize(64, 64);
    this.sprite.setDepth(DEPTH.PLAYER);
    this.sprite.setCollideWorldBounds(true);

    this.shots = scene.physics.add.group();

    const kb = scene.input.keyboard!;
    this.cursors = kb.createCursorKeys();
    this.wasd = {
      up: kb.addKey(resolveKeyCode(keyConfig, 'moveUp')),
      down: kb.addKey(resolveKeyCode(keyConfig, 'moveDown')),
      left: kb.addKey(resolveKeyCode(keyConfig, 'moveLeft')),
      right: kb.addKey(resolveKeyCode(keyConfig, 'moveRight')),
    };
    this.shiftKey = kb.addKey(resolveKeyCode(keyConfig, 'slow'));
    this.aKey = kb.addKey(resolveKeyCode(keyConfig, 'shotA'));
    this.bKey = kb.addKey(resolveKeyCode(keyConfig, 'bomb'));
    this.cKey = kb.addKey(resolveKeyCode(keyConfig, 'rapidFire'));
    this.dKey = kb.addKey(resolveKeyCode(keyConfig, 'spreadShot'));

    // ヒットボックス表示（中心1ドット）
    this.hitboxGraphic = scene.add.rectangle(this.sprite.x, this.sprite.y, 1, 1, 0xffffff, 1);
    this.hitboxGraphic.setDepth(DEPTH.PLAYER + 1);
    this.hitboxGraphic.setVisible(false);

    // 円形ショットチャージインジケーター
    this.chargeGraphic = scene.add.circle(this.sprite.x, this.sprite.y, 36);
    this.chargeGraphic.setStrokeStyle(2, 0x44aaff, 1);
    this.chargeGraphic.setDepth(DEPTH.PLAYER - 1);

    // 当たり判定を中心1ドットに設定
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(1, 1, true);
  }

  update(time: number, delta: number): void {
    if (!this.isAlive) return;

    this.handleMovement();
    this.handleShooting(delta);
    this.handleBomb(delta);
    this.updateInvincibility(delta);
    this.updateChain(delta);

    if (this.hitboxGraphic) {
      this.hitboxGraphic.setPosition(this.sprite.x, this.sprite.y);
    }

    if (this.chargeGraphic) {
      this.chargeGraphic.setPosition(this.sprite.x, this.sprite.y);
      if (this.timerD <= 0) {
        // チャージ完了: 点滅
        this.chargeGraphic.setStrokeStyle(2, 0x44ffff, 0.5 + Math.sin(time * 0.008) * 0.5);
      } else {
        // チャージ中: 進捗に応じてフェードイン
        const progress = 1 - this.timerD / INTERVAL_D;
        this.chargeGraphic.setStrokeStyle(2, 0x4488ff, progress * 0.5);
      }
    }

    if (this.isInvincible) {
      this.sprite.setAlpha(Math.sin(time * 0.02) > 0 ? 1 : 0.3);
    } else {
      this.sprite.setAlpha(1);
    }
  }

  private handleMovement(): void {
    const focused = this.shiftKey.isDown;
    const speed = focused ? PLAYER_FOCUS_SPEED : PLAYER_SPEED;

    const vx =
      (this.cursors.left.isDown || this.wasd.left.isDown ? -1 : 0) +
      (this.cursors.right.isDown || this.wasd.right.isDown ? 1 : 0);
    const vy =
      (this.cursors.up.isDown || this.wasd.up.isDown ? -1 : 0) +
      (this.cursors.down.isDown || this.wasd.down.isDown ? 1 : 0);

    const len = Math.sqrt(vx * vx + vy * vy) || 1;
    this.sprite.setVelocity((vx / len) * speed, (vy / len) * speed);

    this.hitboxGraphic?.setVisible(focused);
  }

  private handleShooting(delta: number): void {
    this.timerC -= delta;
    this.timerD -= delta;

    // C: rapidFire — shotA を自動連射（最優先）
    if (this.cKey.isDown) {
      if (this.timerC <= 0) {
        this.fireNormal();
        this.timerC = INTERVAL_C;
      }
      return;
    }

    // D: 円形ショット（チャージ完了時のみ発射）
    if (Phaser.Input.Keyboard.JustDown(this.dKey)) {
      if (this.timerD <= 0) {
        this.fireCircle();
        this.timerD = INTERVAL_D;
      }
    }

    // A: 単発ショット（キーを押した瞬間のみ発射）
    if (Phaser.Input.Keyboard.JustDown(this.aKey)) {
      this.fireNormal();
    }
  }

  private spawnShot(ox: number, vx: number, vy: number, damage: number): void {
    const shot = this.shots.create(
      this.sprite.x + ox,
      this.sprite.y - 24,
      'player_shot',
    ) as Phaser.Physics.Arcade.Sprite;
    shot.setDepth(DEPTH.PLAYER_SHOT);
    shot.setVelocity(vx, vy);
    shot.setData('damage', damage);
    this.scene.time.delayedCall(1400, () => {
      if (shot.active) shot.destroy();
    });
  }

  // Aボタン: 前方1発
  private fireNormal(): void {
    this.spawnShot(0, 0, -680, PLAYER_SHOT_DAMAGE);
  }

  // Dボタン: 全方位円形ショット（16方向）
  private fireCircle(): void {
    const count = 16;
    const spd = 480;
    for (let i = 0; i < count; i++) {
      const rad = (i / count) * Math.PI * 2;
      const shot = this.shots.create(
        this.sprite.x,
        this.sprite.y,
        'player_shot',
      ) as Phaser.Physics.Arcade.Sprite;
      shot.setDepth(DEPTH.PLAYER_SHOT);
      shot.setVelocity(Math.sin(rad) * spd, -Math.cos(rad) * spd);
      shot.setData('damage', Math.floor(PLAYER_SHOT_DAMAGE * 0.7));
      this.scene.time.delayedCall(1600, () => {
        if (shot.active) shot.destroy();
      });
    }
  }

  private handleBomb(delta: number): void {
    if (this.isBombing) {
      this.bombTimer -= delta;
      if (this.bombTimer <= 0) this.isBombing = false;
      return;
    }

    if (Phaser.Input.Keyboard.JustDown(this.bKey) && this.bombs > 0) {
      this.bombs--;
      this.activateBomb();
    }
  }

  activateBomb(): void {
    this.isBombing = true;
    this.bombTimer = this.BOMB_DURATION;
    this.isInvincible = true;
    this.invincibleTimer = this.BOMB_DURATION + 500;

    const circle = this.scene.add.circle(this.sprite.x, this.sprite.y, 10, 0xffffff, 0.8);
    circle.setDepth(DEPTH.PLAYER_BOMB);

    this.scene.tweens.add({
      targets: circle,
      scaleX: 50,
      scaleY: 50,
      alpha: 0,
      duration: this.BOMB_DURATION,
      ease: 'Quad.easeOut',
      onComplete: () => circle.destroy(),
    });

    this.scene.cameras.main.flash(300, 255, 255, 255);
    this.fireBombShot();
  }

  // ボム発動時に正面へ大球体ショットを発射
  private fireBombShot(): void {
    const shot = this.shots.create(
      this.sprite.x,
      this.sprite.y - 40,
      'bomb_shot',
    ) as Phaser.Physics.Arcade.Sprite;
    shot.setDepth(DEPTH.PLAYER_BOMB);
    shot.setDisplaySize(120, 120);
    const body = shot.body as Phaser.Physics.Arcade.Body;
    body.setSize(100, 100, true);
    shot.setVelocity(0, -380);
    shot.setData('damage', 800);
    shot.setData('piercing', true);
    shot.setData('hitSet', new Set<object>());

    // 脈動するスケール演出
    this.scene.tweens.add({
      targets: shot,
      scaleX: shot.scaleX * 1.15,
      scaleY: shot.scaleY * 1.15,
      duration: 200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.scene.time.delayedCall(2500, () => {
      if (shot.active) shot.destroy();
    });
  }

  takeDamage(): void {
    if (this.isInvincible || !this.isAlive) return;

    this.lives--;
    this.chain = 0;
    this.chainTimer = 0;

    if (this.lives <= 0) {
      this.die();
      return;
    }

    this.isInvincible = true;
    this.invincibleTimer = PLAYER_INVINCIBLE_DURATION;
    this.bombs = Math.max(this.bombs, 1);

    this.scene.cameras.main.shake(300, 0.015);
    this.scene.cameras.main.flash(200, 255, 100, 100);
  }

  private die(): void {
    this.isAlive = false;
    this.sprite.setVisible(false);
    this.hitboxGraphic?.setVisible(false);
    this.chargeGraphic?.setVisible(false);
  }

  private updateInvincibility(delta: number): void {
    if (!this.isInvincible) return;
    this.invincibleTimer -= delta;
    if (this.invincibleTimer <= 0) this.isInvincible = false;
  }

  private updateChain(delta: number): void {
    if (this.chain > 0) {
      this.chainTimer -= delta;
      if (this.chainTimer <= 0) {
        this.chain = 0;
        this.chainTimer = 0;
      }
    }
  }

  addKill(baseScore: number): void {
    this.chain++;
    if (this.chain > this.maxChain) this.maxChain = this.chain;
    this.chainTimer = this.CHAIN_TIMEOUT;
    const multiplier = 1 + Math.floor(this.chain / 10) * 0.5;
    this.score += Math.floor(baseScore * multiplier);
  }

  destroy(): void {
    this.hitboxGraphic?.destroy();
    this.chargeGraphic?.destroy();
    this.shots.destroy(true);
  }
}
