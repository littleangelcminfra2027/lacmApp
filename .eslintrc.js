module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    'react/react-in-jsx-scope': 'off',
    'react-native/no-inline-styles': 'warn',
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    // `void promise;` marks a promise we deliberately don't await.
    'no-void': ['error', { allowAsStatement: true }],
  },
};
