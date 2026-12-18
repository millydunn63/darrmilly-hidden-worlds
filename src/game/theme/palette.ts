/**
 * Color palette and typography tokens for the "Elegant Mystery" visual direction.
 * Combines midnight blue, deep plum, warm ivory, and antique gold.
 */
export const ELEGANT_PALETTE = {
  // Midnight Blue
  midnightDeep: 0x090e1c,
  midnightBase: 0x0e1529,
  midnightRich: 0x16203d,
  midnightHex: '#090e1c',

  // Deep Plum
  plumShadow: 0x1e0f29,
  plumBase: 0x2c1638,
  plumHover: 0x3b1e4a,
  plumAccent: 0x4b275c,

  // Warm Ivory
  ivoryHex: '#f5efe6',
  ivorySoftHex: '#dfd3c3',
  ivoryMutedHex: '#b8aa96',
  ivory: 0xf5efe6,

  // Antique Gold
  goldBright: 0xe6ca8c,
  goldBase: 0xc8a256,
  goldShadow: 0x87682e,
  goldBrightHex: '#e6ca8c',
  goldBaseHex: '#c8a256'
} as const;

export const ELEGANT_TYPOGRAPHY = {
  displaySerif: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
  bodySerif: "Georgia, 'Palatino Linotype', 'Times New Roman', serif"
} as const;
