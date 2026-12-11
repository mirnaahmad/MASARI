import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme';

/**
 * 24px line icons from the admin handoff (icons/*.svg).
 * Stroke is `currentColor` in the source; here it comes from `color`.
 */
const iconPaths = {
  alert: ['M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18Z', 'M12 8V13M12 16.5H12.01'],
  arrowLeft: ['M19 12H5', 'M11 18L5 12L11 6'],
  bell: [
    'M6 10a6 6 0 0 1 12 0c0 6 2 8 2 8H4s2-2 2-8Z',
    'M10 21a2 2 0 0 0 4 0',
  ],
  bus: [
    'M6 3H18a2 2 0 0 1 2 2V16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z',
    'M4 11H20',
    'M8 14.5H8.01M16 14.5H16.01',
    'M7 18V20M17 18V20',
  ],
  chart: ['M4 20V10M10 20V4M16 20V13M22 20H2'],
  check: ['M5 12.5L10 17L19 7'],
  chevron: ['M15 6L9 12L15 18'],
  clock: ['M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18Z', 'M12 7V12L15 14'],
  close: ['M6 6L18 18M18 6L6 18'],
  eye: [
    'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z',
    'M12 15a3 3 0 1 0 0-6a3 3 0 0 0 0 6Z',
  ],
  eyeOff: [
    'M3 3L21 21',
    'M10.6 6.2A10.9 10.9 0 0 1 12 6c6.5 0 10 6 10 6a17.6 17.6 0 0 1-3 3.7',
    'M6.6 6.7C3.7 8.6 2 12 2 12s3.5 6 10 6a10.8 10.8 0 0 0 4.4-.9',
  ],
  home: ['M4 11L12 4L20 11', 'M6 10V20H18V10', 'M10 20V15H14V20'],
  lock: ['M6 11H18V21H6V11Z', 'M9 11V7a3 3 0 0 1 6 0v4'],
  logout: [
    'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3',
    'M10 8L6 12l4 4',
    'M6 12H15',
  ],
  message: ['M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z'],
  person: ['M12 11a4 4 0 1 0 0-8a4 4 0 0 0 0 8Z', 'M4 21a8 8 0 0 1 16 0'],
  pin: [
    'M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12Z',
    'M12 12.5a2.5 2.5 0 1 0 0-5a2.5 2.5 0 0 0 0 5Z',
  ],
  plus: ['M12 5V19M5 12H19'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4V11H13'],
  route: [
    'M6 20a2 2 0 1 0 0-4a2 2 0 0 0 0 4Z',
    'M18 8a2 2 0 1 0 0-4a2 2 0 0 0 0 4Z',
    'M8 18H14a3 3 0 0 0 0-6H10a3 3 0 0 1 0-6H16',
  ],
  school: [
    'M2 9L12 5L22 9L12 13L2 9Z',
    'M6 11V16C6 17.4 8.7 18.5 12 18.5C15.3 18.5 18 17.4 18 16V11',
  ],
  search: ['M11 18a7 7 0 1 0 0-14a7 7 0 0 0 0 14Z', 'M20 20L16 16'],
  ticket: [
    'M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Z',
    'M12 6V18',
  ],
  wallet: [
    'M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3M21 9h-5a3 3 0 0 0 0 6h5V9Z',
  ],
  work: [
    'M4 9H20V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9Z',
    'M9 9V6a2 2 0 0 1 2-2H13a2 2 0 0 1 2 2V9',
    'M4 13H20',
  ],
} as const satisfies Record<string, readonly string[]>;

export type IconName = keyof typeof iconPaths;

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
};

export function Icon({
  name,
  size = 24,
  color = colors.textPrimary,
  strokeWidth = 2,
  style,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      {iconPaths[name].map((d, index) => (
        <Path
          key={index}
          d={d}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}
