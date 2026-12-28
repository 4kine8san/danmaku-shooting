import Phaser from 'phaser';

export class ObjectPool<T extends Phaser.GameObjects.GameObject> {
  private pool: T[] = [];
  private factory: () => T;

  constructor(factory: () => T, initialSize = 0) {
    this.factory = factory;
    for (let i = 0; i < initialSize; i++) {
      const obj = this.factory();
      (obj as unknown as { setActive: (v: boolean) => void }).setActive(false);
      (obj as unknown as { setVisible: (v: boolean) => void }).setVisible(false);
      this.pool.push(obj);
    }
  }

  get(): T {
    const inactive = this.pool.find((obj) => !obj.active);
    if (inactive) {
      (inactive as unknown as { setActive: (v: boolean) => void }).setActive(true);
      (inactive as unknown as { setVisible: (v: boolean) => void }).setVisible(true);
      return inactive;
    }
    const obj = this.factory();
    this.pool.push(obj);
    return obj;
  }

  release(obj: T): void {
    (obj as unknown as { setActive: (v: boolean) => void }).setActive(false);
    (obj as unknown as { setVisible: (v: boolean) => void }).setVisible(false);
  }

  getActive(): T[] {
    return this.pool.filter((obj) => obj.active);
  }

  releaseAll(): void {
    this.pool.forEach((obj) => this.release(obj));
  }
}
