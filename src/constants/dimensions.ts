export const dimensions = {
  // Minimum supported viewport width
  minViewportWidth: 320,

  // Touch target sizes
  touchTarget: {
    min: 44,
    comfortable: 48,
  },

  // Border radius
  radius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },

  // Spacing
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    '2xl': 48,
  },

  // Animation durations
  animation: {
    fast: 120,
    normal: 180,
    slow: 300,
  },

  // Puzzle board
  puzzle: {
    gap: 2,
    borderWidth: 2,
  },
} as const;
