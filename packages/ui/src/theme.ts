// Shared component base styles and utilities
// These work with both Tailwind CSS (web) and NativeWind (mobile)

export const colors = {
  // Journal page colors
  paper: {
    light: '#FFFEF5',
    dark: '#1a1a1f'
  },
  lines: {
    light: '#E0D4C8',
    dark: '#3a3a40'
  },
  margin: {
    light: '#F0C8C0',
    dark: '#8B5A5A'
  },
  ink: {
    light: '#2C3E50',
    dark: '#E8E4DF'
  },
  
  // Brand colors
  primary: {
    50: '#F0F9FF',
    100: '#E0F2FE',
    200: '#BAE6FD',
    300: '#7DD3FC',
    400: '#38BDF8',
    500: '#0EA5E9',
    600: '#0284C7',
    700: '#0369A1',
    800: '#075985',
    900: '#0C4A6E'
  },
  
  // Mood colors
  moods: {
    joyful: '#FFD700',
    grateful: '#FF69B4',
    calm: '#87CEEB',
    anxious: '#FFA500',
    sad: '#4169E1',
    frustrated: '#DC143C',
    energetic: '#32CD32',
    tired: '#808080',
    hopeful: '#9370DB',
    reflective: '#20B2AA'
  },
  
  // Weather colors
  weather: {
    sunny: '#FFD700',
    cloudy: '#B0C4DE',
    rainy: '#4682B4',
    snowy: '#FFFFFF',
    windy: '#87CEEB',
    stormy: '#2F4F4F'
  }
};

// Spacing scale (used for consistent sizing)
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64
};

// Typography scale
export const typography = {
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36
  },
  lineHeights: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
    journal: 2 // For ruled lines
  }
};

// Journal page dimensions
export const journalLayout = {
  marginWidth: 48, // Left margin width in pixels
  lineHeight: 28, // Height of each ruled line
  hourBlockHeight: 84, // 3 lines * 28px
  headerHeight: 80,
  footerHeight: 60
};

// Animation durations
export const animations = {
  fast: 150,
  normal: 300,
  slow: 500
};

// Border radius
export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999
};

// Shadows
export const shadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)'
};
