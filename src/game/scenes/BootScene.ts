import Phaser from 'phaser';

/** Initial bootstrap scene before entering the main menu. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create(): void {
    this.scene.start('MainMenuScene');
  }
}
