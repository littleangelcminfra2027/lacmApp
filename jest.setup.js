/* eslint-env jest */

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

// Icons and gradients are drawn with react-native-svg, which needs native code.
// In tests every SVG element renders as a plain View.
jest.mock('react-native-svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  const SvgMock = ({ children }) => React.createElement(View, null, children);
  const elements = [
    'Svg',
    'Circle',
    'ClipPath',
    'Defs',
    'Ellipse',
    'G',
    'Line',
    'LinearGradient',
    'Path',
    'Polygon',
    'Polyline',
    'RadialGradient',
    'Rect',
    'Stop',
    'Text',
  ];
  return {
    __esModule: true,
    default: SvgMock,
    ...Object.fromEntries(elements.map(name => [name, SvgMock])),
  };
});

jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock'),
);
