import { Text, type TextProps } from 'react-native';

import { typography, type TypographyName } from '@/theme';

type AppTextProps = TextProps & {
  variant?: TypographyName;
  color?: string;
  align?: 'right' | 'left' | 'center';
};

export function AppText({
  variant = 'bodyLg',
  color,
  align,
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      {...rest}
      style={[
        typography[variant],
        color ? { color } : null,
        align ? { textAlign: align } : null,
        style,
      ]}
    />
  );
}
