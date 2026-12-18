import Phaser from 'phaser';
import { ELEGANT_PALETTE, ELEGANT_TYPOGRAPHY } from '../theme/palette';
import { ElegantButton } from '../ui/ElegantButton';
import { MysteryBackdrop } from '../ui/MysteryBackdrop';

/**
 * Responsive main menu scene for DarrMilly Hidden Worlds — El Secreto de los Rincones.
 * Styled in the "Elegant Mystery" direction using Phaser Graphics and Text only.
 */
export class MainMenuScene extends Phaser.Scene {
  private backdrop!: MysteryBackdrop;
  private ornamentLayer!: Phaser.GameObjects.Graphics;
  private brandText!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;
  private playButton!: ElegantButton;
  private settingsButton!: ElegantButton;
  private statusText!: Phaser.GameObjects.Text;
  private statusTween?: Phaser.Tweens.Tween;

  constructor() {
    super('MainMenuScene');
  }

  create(): void {
    this.backdrop = new MysteryBackdrop(this);
    this.ornamentLayer = this.add.graphics().setDepth(3);

    this.brandText = this.add
      .text(0, 0, 'DARRMILLY HIDDEN WORLDS', {
        fontFamily: ELEGANT_TYPOGRAPHY.displaySerif,
        fontSize: '16px',
        color: ELEGANT_PALETTE.goldBrightHex,
        letterSpacing: 6,
        align: 'center'
      })
      .setOrigin(0.5)
      .setDepth(4);

    this.titleText = this.add
      .text(0, 0, 'El Secreto de los Rincones', {
        fontFamily: ELEGANT_TYPOGRAPHY.displaySerif,
        fontSize: '54px',
        color: ELEGANT_PALETTE.ivoryHex,
        align: 'center',
        shadow: {
          offsetX: 0,
          offsetY: 3,
          color: '#040710',
          blur: 10,
          fill: true
        }
      })
      .setOrigin(0.5)
      .setDepth(4);

    this.playButton = new ElegantButton(this, 0, 0, {
      label: 'JUGAR',
      variant: 'primary',
      width: 300,
      height: 62,
      fontSize: 22,
      onClick: () => this.showMenuNotice('Preparando los rincones del misterio…')
    }).setDepth(5);

    this.settingsButton = new ElegantButton(this, 0, 0, {
      label: 'AJUSTES',
      variant: 'secondary',
      width: 236,
      height: 48,
      fontSize: 17,
      onClick: () => this.showMenuNotice('Los ajustes estarán disponibles próximamente.')
    }).setDepth(5);

    this.statusText = this.add
      .text(0, 0, '', {
        fontFamily: ELEGANT_TYPOGRAPHY.bodySerif,
        fontSize: '15px',
        fontStyle: 'italic',
        color: ELEGANT_PALETTE.ivoryMutedHex,
        align: 'center'
      })
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(4);

    this.layout(this.scale.width, this.scale.height);

    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(width: number, height: number): void {
    if (width <= 0 || height <= 0) return;

    this.backdrop.resize(width, height);

    const minDim = Math.min(width, height);
    const maxContentWidth = Math.max(240, width - Math.max(64, width * 0.16));

    // Typography sizing responsive to viewport dimensions
    const brandSize = Phaser.Math.Clamp(Math.round(minDim * 0.023), 11, 17);
    const titleSize = Phaser.Math.Clamp(
      Math.round(Math.min(width * 0.056, height * 0.085)),
      26,
      62
    );
    const statusSize = Phaser.Math.Clamp(Math.round(minDim * 0.022), 13, 16);

    this.brandText.setFontSize(brandSize);
    this.brandText.setWordWrapWidth(maxContentWidth);

    this.titleText.setFontSize(titleSize);
    this.titleText.setWordWrapWidth(maxContentWidth);

    this.statusText.setFontSize(statusSize);
    this.statusText.setWordWrapWidth(maxContentWidth);

    // Button sizing responsive to viewport
    const primaryW = Math.min(
      Math.round(maxContentWidth * 0.9),
      Phaser.Math.Clamp(Math.round(width * 0.3), 220, 340)
    );
    const primaryH = Phaser.Math.Clamp(Math.round(height * 0.092), 50, 66);
    const primaryFont = Phaser.Math.Clamp(Math.round(primaryH * 0.36), 17, 24);

    const secondaryW = Math.round(primaryW * 0.78);
    const secondaryH = Phaser.Math.Clamp(Math.round(primaryH * 0.78), 42, 52);
    const secondaryFont = Phaser.Math.Clamp(Math.round(secondaryH * 0.36), 14, 18);

    this.playButton.setDimensions(primaryW, primaryH, primaryFont);
    this.settingsButton.setDimensions(secondaryW, secondaryH, secondaryFont);

    // Measure text blocks and arrange vertically with balanced breathing room
    const cx = width * 0.5;
    const compact = height < 560;
    const gapBrandToDivider = compact ? 14 : 20;
    const gapDividerToTitle = compact ? 18 : 26;
    const gapTitleToOrnament = compact ? 18 : 28;
    const gapOrnamentToPlay = compact ? 28 : 42;
    const gapPlayToSettings = compact ? 14 : 20;
    const gapSettingsToStatus = compact ? 18 : 26;

    const totalHeight =
      this.brandText.height +
      gapBrandToDivider +
      gapDividerToTitle +
      this.titleText.height +
      gapTitleToOrnament +
      gapOrnamentToPlay +
      primaryH +
      gapPlayToSettings +
      secondaryH;

    let cursorY = Math.max(height * 0.14, (height - totalHeight) * 0.48);

    this.brandText.setPosition(cx, cursorY + this.brandText.height * 0.5);
    cursorY += this.brandText.height + gapBrandToDivider;

    const brandDividerY = cursorY;
    cursorY += gapDividerToTitle;

    this.titleText.setPosition(cx, cursorY + this.titleText.height * 0.5);
    cursorY += this.titleText.height + gapTitleToOrnament;

    const titleOrnamentY = cursorY;
    cursorY += gapOrnamentToPlay;

    this.playButton.setPosition(cx, cursorY + primaryH * 0.5);
    cursorY += primaryH + gapPlayToSettings;

    this.settingsButton.setPosition(cx, cursorY + secondaryH * 0.5);
    cursorY += secondaryH + gapSettingsToStatus;

    this.statusText.setPosition(cx, Math.min(height - 34, cursorY));

    this.drawDividers(cx, maxContentWidth, brandDividerY, titleOrnamentY);
  }

  private drawDividers(
    cx: number,
    maxContentWidth: number,
    brandDividerY: number,
    titleOrnamentY: number
  ): void {
    const g = this.ornamentLayer;
    g.clear();

    // Fine antique-gold rule below the brand name
    const shortHalf = Math.min(110, maxContentWidth * 0.24);
    g.lineStyle(1, ELEGANT_PALETTE.goldBase, 0.55);
    g.beginPath();
    g.moveTo(cx - shortHalf, brandDividerY);
    g.lineTo(cx + shortHalf, brandDividerY);
    g.strokePath();

    // Ornamental diamond crest divider beneath the game title
    const wideHalf = Math.min(220, maxContentWidth * 0.42);
    const centerGap = 14;

    g.lineStyle(1.5, ELEGANT_PALETTE.goldBase, 0.65);
    g.beginPath();
    g.moveTo(cx - wideHalf, titleOrnamentY);
    g.lineTo(cx - centerGap, titleOrnamentY);
    g.moveTo(cx + centerGap, titleOrnamentY);
    g.lineTo(cx + wideHalf, titleOrnamentY);
    g.strokePath();

    // End caps
    g.fillStyle(ELEGANT_PALETTE.goldBase, 0.7);
    g.fillCircle(cx - wideHalf, titleOrnamentY, 2);
    g.fillCircle(cx + wideHalf, titleOrnamentY, 2);

    // Center diamond crest
    const dSize = 6;
    g.fillStyle(ELEGANT_PALETTE.goldBright, 0.9);
    g.fillPoints(
      [
        new Phaser.Geom.Point(cx, titleOrnamentY - dSize),
        new Phaser.Geom.Point(cx + dSize, titleOrnamentY),
        new Phaser.Geom.Point(cx, titleOrnamentY + dSize),
        new Phaser.Geom.Point(cx - dSize, titleOrnamentY)
      ],
      true
    );
  }

  private showMenuNotice(message: string): void {
    if (this.statusTween) {
      this.statusTween.stop();
    }

    this.statusText.setText(message);
    this.statusText.setAlpha(0);

    this.statusTween = this.tweens.add({
      targets: this.statusText,
      alpha: 1,
      duration: 240,
      ease: 'Sine.easeOut',
      hold: 2400,
      yoyo: true
    });
  }

  private cleanup(): void {
    this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    if (this.statusTween) {
      this.statusTween.stop();
    }
    this.backdrop.destroy();
  }
}
