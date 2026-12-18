import Phaser from 'phaser';

/** Placeholder main menu scene for DarrMilly Hidden Worlds. */
export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('MainMenuScene');
  }

  create(): void {
    const { width, height } = this.scale;

    this.add
      .text(width / 2, height * 0.42, 'DarrMilly Hidden Worlds', {
        fontFamily: 'Georgia, serif',
        fontSize: '48px',
        color: '#f4efe6'
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height * 0.54, 'El Secreto de los Rincones', {
        fontFamily: 'Georgia, serif',
        fontSize: '28px',
        color: '#c9b79c'
      })
      .setOrigin(0.5);
  }
}
