import Phaser from 'phaser';
import { ELEGANT_PALETTE } from '../theme/palette';

interface AmbientMote {
  node: Phaser.GameObjects.Arc;
  normX: number;
  normY: number;
  baseAlpha: number;
  driftRange: number;
}

/**
 * Procedural Phaser Graphics backdrop for the "Elegant Mystery" menu.
 * Renders layered midnight-to-plum washes, subtle geometric crest filigree,
 * a responsive antique-gold frame, and gentle ambient dust motes.
 */
export class MysteryBackdrop {
  private readonly scene: Phaser.Scene;
  private readonly atmosphericLayer: Phaser.GameObjects.Graphics;
  private readonly frameLayer: Phaser.GameObjects.Graphics;
  private readonly motes: AmbientMote[] = [];
  private readonly moteTweens: Phaser.Tweens.Tween[] = [];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.atmosphericLayer = scene.add.graphics().setDepth(0);
    this.frameLayer = scene.add.graphics().setDepth(2);
    this.createAmbientMotes();
  }

  /** Updates all procedural geometry and ambient mote anchors for the viewport size. */
  public resize(width: number, height: number): void {
    this.drawAtmosphere(width, height);
    this.drawOrnamentalFrame(width, height);
    this.positionMotes(width, height);
  }

  /** Cleans up tweens and graphics owned by the backdrop. */
  public destroy(): void {
    for (const tween of this.moteTweens) {
      tween.stop();
    }
    this.moteTweens.length = 0;

    for (const mote of this.motes) {
      mote.node.destroy();
    }
    this.motes.length = 0;

    this.atmosphericLayer.destroy();
    this.frameLayer.destroy();
  }

  private drawAtmosphere(width: number, height: number): void {
    const g = this.atmosphericLayer;
    g.clear();

    // Base midnight canvas
    g.fillStyle(ELEGANT_PALETTE.midnightDeep, 1);
    g.fillRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.44;
    const maxDim = Math.max(width, height);
    const minDim = Math.min(width, height);

    // Layered nocturnal washes transitioning from midnight blue to soft deep plum
    const washSteps = [
      { radius: maxDim * 0.72, color: ELEGANT_PALETTE.midnightBase, alpha: 0.9 },
      { radius: maxDim * 0.52, color: ELEGANT_PALETTE.midnightRich, alpha: 0.55 },
      { radius: maxDim * 0.36, color: ELEGANT_PALETTE.plumShadow, alpha: 0.48 },
      { radius: maxDim * 0.22, color: ELEGANT_PALETTE.plumBase, alpha: 0.32 }
    ];

    for (const step of washSteps) {
      g.fillStyle(step.color, step.alpha);
      g.fillEllipse(cx, cy, step.radius * 1.35, step.radius);
    }

    // Subtle secondary plum corner aura for depth without harsh contrast
    g.fillStyle(ELEGANT_PALETTE.plumBase, 0.22);
    g.fillCircle(width * 0.14, height * 0.86, minDim * 0.42);
    g.fillCircle(width * 0.86, height * 0.16, minDim * 0.36);

    // Delicate geometric compass/keyhole filigree behind the title crest
    const crestY = height * 0.33;
    const outerRingR = Phaser.Math.Clamp(minDim * 0.26, 95, 220);
    const innerRingR = outerRingR * 0.76;

    g.lineStyle(1, ELEGANT_PALETTE.goldBase, 0.16);
    g.strokeCircle(cx, crestY, outerRingR);

    g.lineStyle(1, ELEGANT_PALETTE.goldBright, 0.1);
    g.strokeCircle(cx, crestY, innerRingR);

    // Faint rotated diamond inscribed inside the crest circle
    const diamondR = innerRingR * 0.96;
    g.lineStyle(1, ELEGANT_PALETTE.goldBase, 0.11);
    g.beginPath();
    g.moveTo(cx, crestY - diamondR);
    g.lineTo(cx + diamondR, crestY);
    g.lineTo(cx, crestY + diamondR);
    g.lineTo(cx - diamondR, crestY);
    g.closePath();
    g.strokePath();

    // Fine cardinal ticks on the outer crest ring
    const tickLen = Math.max(8, outerRingR * 0.08);
    g.lineStyle(1.5, ELEGANT_PALETTE.goldBright, 0.2);
    this.drawLine(g, cx, crestY - outerRingR - tickLen, cx, crestY - outerRingR + tickLen);
    this.drawLine(g, cx, crestY + outerRingR - tickLen, cx, crestY + outerRingR + tickLen);
    this.drawLine(g, cx - outerRingR - tickLen, crestY, cx - outerRingR + tickLen, crestY);
    this.drawLine(g, cx + outerRingR - tickLen, crestY, cx + outerRingR + tickLen, crestY);
  }

  private drawOrnamentalFrame(width: number, height: number): void {
    const g = this.frameLayer;
    g.clear();

    const minDim = Math.min(width, height);
    const outerMargin = Phaser.Math.Clamp(minDim * 0.035, 14, 34);
    const innerOffset = Phaser.Math.Clamp(minDim * 0.014, 6, 12);
    const cornerSize = Phaser.Math.Clamp(minDim * 0.04, 14, 30);

    const left = outerMargin;
    const top = outerMargin;
    const right = width - outerMargin;
    const bottom = height - outerMargin;
    const frameW = right - left;
    const frameH = bottom - top;

    // Outer antique gold hairline
    g.lineStyle(1.5, ELEGANT_PALETTE.goldBase, 0.45);
    g.strokeRect(left, top, frameW, frameH);

    // Inner recessed hairline
    g.lineStyle(1, ELEGANT_PALETTE.goldBright, 0.18);
    g.strokeRect(
      left + innerOffset,
      top + innerOffset,
      frameW - innerOffset * 2,
      frameH - innerOffset * 2
    );

    // Stepped L-shaped corner accents with tiny diamonds
    const corners = [
      { x: left, y: top, sx: 1, sy: 1 },
      { x: right, y: top, sx: -1, sy: 1 },
      { x: right, y: bottom, sx: -1, sy: -1 },
      { x: left, y: bottom, sx: 1, sy: -1 }
    ];

    g.lineStyle(2, ELEGANT_PALETTE.goldBright, 0.58);
    for (const c of corners) {
      this.drawLine(g, c.x, c.y + c.sy * cornerSize, c.x, c.y);
      this.drawLine(g, c.x, c.y, c.x + c.sx * cornerSize, c.y);

      const dotX = c.x + c.sx * (innerOffset + 4);
      const dotY = c.y + c.sy * (innerOffset + 4);
      g.fillStyle(ELEGANT_PALETTE.goldBright, 0.55);
      g.fillPoints(
        [
          new Phaser.Geom.Point(dotX, dotY - 3),
          new Phaser.Geom.Point(dotX + 3, dotY),
          new Phaser.Geom.Point(dotX, dotY + 3),
          new Phaser.Geom.Point(dotX - 3, dotY)
        ],
        true
      );
    }
  }

  private createAmbientMotes(): void {
    const moteSpecs = [
      { normX: 0.16, normY: 0.24, radius: 1.8, alpha: 0.35, duration: 4800 },
      { normX: 0.82, normY: 0.22, radius: 2.2, alpha: 0.28, duration: 5600 },
      { normX: 0.24, normY: 0.68, radius: 1.5, alpha: 0.25, duration: 5100 },
      { normX: 0.78, normY: 0.72, radius: 2.0, alpha: 0.32, duration: 6000 },
      { normX: 0.35, normY: 0.19, radius: 1.4, alpha: 0.24, duration: 4400 },
      { normX: 0.66, normY: 0.81, radius: 1.7, alpha: 0.28, duration: 5300 },
      { normX: 0.12, normY: 0.52, radius: 2.0, alpha: 0.22, duration: 6200 },
      { normX: 0.88, normY: 0.48, radius: 1.6, alpha: 0.26, duration: 4900 }
    ];

    moteSpecs.forEach((spec, index) => {
      const color = index % 2 === 0 ? ELEGANT_PALETTE.goldBright : ELEGANT_PALETTE.ivory;
      const node = this.scene.add.circle(0, 0, spec.radius, color, spec.alpha).setDepth(1);
      const mote: AmbientMote = {
        node,
        normX: spec.normX,
        normY: spec.normY,
        baseAlpha: spec.alpha,
        driftRange: 10 + (index % 3) * 4
      };
      this.motes.push(mote);

      const tween = this.scene.tweens.add({
        targets: node,
        alpha: { from: spec.alpha * 0.35, to: spec.alpha },
        duration: spec.duration,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: index * 320
      });
      this.moteTweens.push(tween);
    });
  }

  private positionMotes(width: number, height: number): void {
    for (const mote of this.motes) {
      mote.node.setPosition(width * mote.normX, height * mote.normY);
    }
  }

  private drawLine(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): void {
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.strokePath();
  }
}
