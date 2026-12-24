module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // Needed by zod v4, which uses `export * as name from` syntax.
    '@babel/plugin-transform-export-namespace-from',
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        safe: false,
        allowUndefined: true,
      },
    ],
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ios.ts', '.android.ts', '.ts', '.tsx', '.js', '.json'],
        alias: {
          '@': './src',
        },
      },
    ],
    // Compiles Reanimated worklets so animations run on the UI thread. Must be last.
    'react-native-worklets/plugin',
  ],
};
