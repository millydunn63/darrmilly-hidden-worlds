import Phaser from 'phaser';
import { ELEGANT_PALETTE, ELEGANT_TYPOGRAPHY } from '../theme/palette';

export type ButtonVariant = 'primary' | 'secondary';

export interface ElegantButtonOptions {
  label: string;
  variant: ButtonVariant;
  width: number;
  height: number;
  fontSize: number;
  onClick: () => void;
}

/**
 * Reusable procedural button component styled for "Elegant Mystery".
 * Uses Phaser Graphics and Text only, supporting responsive resizing and tactile states.
 */
export class ElegantButton extends Phaser.GameObjects.Container {
  private readonly variant: ButtonVariant;
  private readonly onClick: () => void;
  private readonly background: Phaser.GameObjects.Graphics;
  private readonly labelText: Phaser.GameObjects.Text;
  private readonly hitZone: Phaser.GameObjects.Zone;

  private buttonWidth: number;
  private buttonHeight: number;
  private isHovered = false;
  private isPressed = false;

  constructor(scene: Phaser.Scene, x: number, y: number, options: ElegantButtonOptions) {
    super(scene, x, y);

    this.variant = options.variant;
    this.onClick = options.onClick;
    this.buttonWidth = options.width;
    this.buttonHeight = options.height;

    this.background = scene.add.graphics();
    this.labelText = scene.add
      .text(0, 0, options.label, {
        fontFamily: ELEGANT_TYPOGRAPHY.displaySerif,
        fontSize: `${options.fontSize}px`,
        fontStyle: options.variant === 'primary' ? 'bold' : 'normal',
        color:
          options.variant === 'primary'
            ? ELEGANT_PALETTE.ivoryHex
            : ELEGANT_PALETTE.ivorySoftHex,
        letterSpacing: options.variant === 'primary' ? 4 : 3
      })
      .setOrigin(0.5);

    this.hitZone = scene.add
      .zone(0, 0, options.width, options.height)
      .setInteractive({ useHandCursor: true });

    this.add([this.background, this.labelText, this.hitZone]);
    this.bindInteractions();
    this.redraw();

    scene.add.existing(this);
  }

  /** Resizes the button frame, typography, and interactive hit area cleanly. */
  public setDimensions(width: number, height: number, fontSize: number): void {
    this.buttonWidth = width;
    this.buttonHeight = height;

    this.labelText.setFontSize(fontSize);
    this.hitZone.setSize(width, height);
    this.redraw();
  }

  private bindInteractions(): void {
    this.hitZone.on(Phaser.Input.Events.POINTER_OVER, () => {
      this.isHovered = true;
      this.animateScale(1.025);
      this.redraw();
    });

    this.hitZone.on(Phaser.Input.Events.POINTER_OUT, () => {
      this.isHovered = false;
      this.isPressed = false;
      this.animateScale(1);
      this.redraw();
    });

    this.hitZone.on(Phaser.Input.Events.POINTER_DOWN, () => {
      this.isPressed = true;
      this.animateScale(0.985);
      this.redraw();
    });

    this.hitZone.on(Phaser.Input.Events.POINTER_UP, () => {
      const wasPressed = this.isPressed;
      this.isPressed = false;
      this.animateScale(this.isHovered ? 1.025 : 1);
      this.redraw();

      if (wasPressed) {
        this.onClick();
      }
    });
  }

  private animateScale(targetScale: number): void {
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: this,
      scaleX: targetScale,
      scaleY: targetScale,
      duration: 130,
      ease: 'Sine.easeOut'
    });
  }

  private redraw(): void {
    const g = this.background;
    g.clear();

    const w = this.buttonWidth;
    const h = this.buttonHeight;
    const halfW = w / 2;
    const halfH = h / 2;
    const cornerRadius = 6;

    const isPrimary = this.variant === 'primary';

    // Soft outer glow on hover for primary CTA
    if (isPrimary && this.isHovered && !this.isPressed) {
      g.lineStyle(4, ELEGANT_PALETTE.goldBright, 0.2);
      g.strokeRoundedRect(-halfW - 3, -halfH - 3, w + 6, h + 6, cornerRadius + 2);
    }

    // Drop shadow behind button
    g.fillStyle(0x040710, isPrimary ? 0.55 : 0.4);
    g.fillRoundedRect(-halfW, -halfH + 4, w, h, cornerRadius);

    // Button surface fill
    const fillColor = this.resolveFillColor(isPrimary);
    const fillAlpha = isPrimary ? 0.96 : this.isHovered ? 0.88 : 0.72;
    g.fillStyle(fillColor, fillAlpha);
    g.fillRoundedRect(-halfW, -halfH, w, h, cornerRadius);

    // Subtle upper highlight sheen
    g.fillStyle(ELEGANT_PALETTE.goldBright, isPrimary ? 0.08 : 0.04);
    g.fillRoundedRect(-halfW + 2, -halfH + 2, w - 4, h * 0.42, cornerRadius - 1);

    // Outer border
    const borderColor =
      this.isHovered || isPrimary ? ELEGANT_PALETTE.goldBright : ELEGANT_PALETTE.goldBase;
    const borderAlpha = isPrimary ? (this.isHovered ? 1 : 0.88) : this.isHovered ? 0.85 : 0.52;
    g.lineStyle(isPrimary ? 2 : 1.5, borderColor, borderAlpha);
    g.strokeRoundedRect(-halfW, -halfH, w, h, cornerRadius);

    // Inner recessed gold filigree line for the primary button
    if (isPrimary) {
      const inset = 5;
      g.lineStyle(1, ELEGANT_PALETTE.goldBase, this.isHovered ? 0.55 : 0.35);
      g.strokeRoundedRect(
        -halfW + inset,
        -halfH + inset,
        w - inset * 2,
        h - inset * 2,
        Math.max(2, cornerRadius - 2)
      );

      // Small side diamond ornaments inside the primary button
      const diamondOffset = halfW - 18;
      this.drawDiamond(g, -diamondOffset, 0, 3.5, ELEGANT_PALETTE.goldBright, 0.75);
      this.drawDiamond(g, diamondOffset, 0, 3.5, ELEGANT_PALETTE.goldBright, 0.75);
    }

    // Label color adjustment for hover / press feedback
    const textColor = isPrimary
      ? this.isHovered
        ? ELEGANT_PALETTE.goldBrightHex
        : ELEGANT_PALETTE.ivoryHex
      : this.isHovered
        ? ELEGANT_PALETTE.ivoryHex
        : ELEGANT_PALETTE.ivorySoftHex;

    this.labelText.setColor(textColor);
    this.labelText.setY(this.isPressed ? 1 : 0);
  }

  private resolveFillColor(isPrimary: boolean): number {
    if (isPrimary) {
      if (this.isPressed) return ELEGANT_PALETTE.plumShadow;
      if (this.isHovered) return ELEGANT_PALETTE.plumHover;
      return ELEGANT_PALETTE.plumBase;
    }

    if (this.isPressed) return ELEGANT_PALETTE.midnightDeep;
    if (this.isHovered) return ELEGANT_PALETTE.midnightRich;
    return ELEGANT_PALETTE.midnightBase;
  }

  private drawDiamond(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    size: number,
    color: number,
    alpha: number
  ): void {
    g.fillStyle(color, alpha);
    g.fillPoints(
      [
        new Phaser.Geom.Point(cx, cy - size),
        new Phaser.Geom.Point(cx + size, cy),
        new Phaser.Geom.Point(cx, cy + size),
        new Phaser.Geom.Point(cx - size, cy)
      ],
      true
    );
  }
}
