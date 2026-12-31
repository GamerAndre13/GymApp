import { View } from 'react-native';
import Svg, { Circle, Line, Polygon, Text as SvgText } from 'react-native-svg';

import { MUSCLE_GROUPS } from '@/src/domain/muscles';
import type { MuscleGroup } from '@/src/domain/types';
import { colors } from '@/src/theme';

function polygonPoints(values: number[], center: number, radius: number): string {
  return values
    .map((value, index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / values.length;
      const x = center + Math.cos(angle) * radius * value;
      const y = center + Math.sin(angle) * radius * value;
      return `${x},${y}`;
    })
    .join(' ');
}

export function MuscleRadar({
  values,
  size = 280,
}: {
  values: Record<MuscleGroup, number>;
  size?: number;
}) {
  const center = size / 2;
  const radius = size * 0.31;
  const max = Math.max(1, ...MUSCLE_GROUPS.map((muscle) => values[muscle.id] ?? 0));
  const ratios = MUSCLE_GROUPS.map((muscle) => (values[muscle.id] ?? 0) / max);
  const hasData = max > 1;

  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width={size} height={size}>
        {[0.25, 0.5, 0.75, 1].map((level) => (
          <Polygon
            key={level}
            points={polygonPoints(MUSCLE_GROUPS.map(() => level), center, radius)}
            fill="none"
            stroke={colors.border}
            strokeWidth={1}
          />
        ))}

        {MUSCLE_GROUPS.map((muscle, index) => {
          const angle = -Math.PI / 2 + (index * 2 * Math.PI) / MUSCLE_GROUPS.length;
          return (
            <Line
              key={muscle.id}
              x1={center}
              y1={center}
              x2={center + Math.cos(angle) * radius}
              y2={center + Math.sin(angle) * radius}
              stroke={colors.borderSoft}
              strokeWidth={1}
            />
          );
        })}

        <Polygon
          points={polygonPoints(ratios, center, radius)}
          fill="rgba(255, 107, 53, 0.16)"
          stroke={colors.primary}
          strokeWidth={2}
        />

        {hasData
          ? MUSCLE_GROUPS.map((muscle, index) => {
              const angle = -Math.PI / 2 + (index * 2 * Math.PI) / MUSCLE_GROUPS.length;
              const value = ratios[index] ?? 0;
              return (
                <Circle
                  key={muscle.id}
                  cx={center + Math.cos(angle) * radius * value}
                  cy={center + Math.sin(angle) * radius * value}
                  r={3}
                  fill={colors.primary}
                />
              );
            })
          : null}

        {MUSCLE_GROUPS.map((muscle, index) => {
          const angle = -Math.PI / 2 + (index * 2 * Math.PI) / MUSCLE_GROUPS.length;
          const labelRadius = radius + 22;
          return (
            <SvgText
              key={muscle.id}
              x={center + Math.cos(angle) * labelRadius}
              y={center + Math.sin(angle) * labelRadius + 4}
              fill={colors.textMuted}
              fontSize={11}
              fontWeight="700"
              textAnchor="middle"
            >
              {muscle.short}
            </SvgText>
          );
        })}

        {!hasData ? (
          <SvgText
            x={center}
            y={center + 4}
            fill={colors.textDim}
            fontSize={11}
            textAnchor="middle"
          >
            Sem volume ainda
          </SvgText>
        ) : null}
      </Svg>
    </View>
  );
}
