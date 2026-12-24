module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  // Gives Reanimated its JS fallbacks, as no native code runs in tests.
  resolver: 'react-native-reanimated/jest/resolver',
  // Jest picks the "react-native" ESM build, which it can't run; use the CommonJS one.
  moduleNameMapper: {
    '^lucide-react-native$':
      '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native|@react-navigation|@react-native-async-storage|react-native-svg|lucide-react-native|react-native-screens|react-native-safe-area-context|react-native-url-polyfill|react-native-reanimated|react-native-worklets)/)',
  ],
};
