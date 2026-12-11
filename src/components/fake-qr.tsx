import { useMemo } from 'react';
import { View } from 'react-native';

import { colors } from '@/theme';

const GRID = 21;

function finderModule(x: number, y: number): boolean {
  const isBorder = x === 0 || y === 0 || x === 6 || y === 6;
  const isCenter = x >= 2 && x <= 4 && y >= 2 && y <= 4;
  return isBorder || isCenter;
}

function random(seed: number) {
  let value = seed >>> 0 || 1;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 0xffffffff;
  };
}

/**
 * Decorative QR used while the real dynamic ticket token is not wired yet.
 * The pattern is deterministic per `seed`, so it changes every refresh.
 */
function buildMatrix(seed: number): boolean[][] {
  const next = random(seed);
  const matrix: boolean[][] = [];

  for (let y = 0; y < GRID; y += 1) {
    const row: boolean[] = [];
    for (let x = 0; x < GRID; x += 1) {
      const inFinder =
        (x < 7 && y < 7) || (x >= GRID - 7 && y < 7) || (x < 7 && y >= GRID - 7);

      if (inFinder) {
        const localX = x >= GRID - 7 ? x - (GRID - 7) : x;
        const localY = y >= GRID - 7 ? y - (GRID - 7) : y;
        row.push(finderModule(localX, localY));
      } else {
        row.push(next() > 0.52);
      }
    }
    matrix.push(row);
  }

  return matrix;
}

type FakeQrProps = {
  seed?: number;
  size?: number;
  color?: string;
  backgroundColor?: string;
};

export function FakeQr({
  seed = 1,
  size = 200,
  color = colors.textPrimary,
  backgroundColor = colors.bgSurface,
}: FakeQrProps) {
  const matrix = useMemo(() => buildMatrix(seed), [seed]);
  const cell = size / GRID;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, backgroundColor }}>
      {matrix.map((row, y) => (
        <View key={y} style={{ flexDirection: 'row' }}>
          {row.map((on, x) => (
            <View
              key={x}
              style={{
                width: cell,
                height: cell,
                backgroundColor: on ? color : backgroundColor,
              }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}
