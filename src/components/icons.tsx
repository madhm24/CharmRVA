import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { colors } from '@/lib/theme';

type IconProps = { size?: number; color?: string; filled?: boolean };

const LEAF =
  'M50 47.5 C45.4 38.3 27 31.4 27 19.9 C27 -0.8 47.7 1.5 50 11.62 ' +
  'C52.3 1.5 73 -0.8 73 19.9 C73 31.4 54.6 38.3 50 47.5 Z';

/** Explore tab: four-leaf clover. */
export function CloverIcon({ size = 26, color = colors.sageDark, filled }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="-2 -2 104 104">
      <Path d="M50 50 Q60 90 84 96" stroke={color} strokeWidth={7} strokeLinecap="round" fill="none" />
      <G fill={filled ? color : 'none'} stroke={color} strokeWidth={filled ? 0 : 7} strokeLinejoin="round">
        {[0, 90, 180, 270].map((a) => (
          <Path key={a} d={LEAF} transform={`rotate(${a} 50 50)`} />
        ))}
      </G>
    </Svg>
  );
}

/** Upcoming (attending) tab: ticket. */
export function TicketIcon({ size = 26, color = colors.sageDark, filled }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5v2a2.5 2.5 0 0 0 0 5v2a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5v-2a2.5 2.5 0 0 0 0-5z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path d="M14.5 6.5v11" stroke={filled ? colors.cream : color} strokeWidth={1.6} strokeDasharray="2 2" />
    </Svg>
  );
}

/** Host tab: plus. */
export function PlusIcon({ size = 30, color = colors.white }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
    </Svg>
  );
}

/** Your events tab + save button: star. */
export function StarIcon({ size = 26, color = colors.sageDark, filled }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Profile tab: person. */
export function PersonIcon({ size = 26, color = colors.sageDark, filled }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={8} r={4} fill={filled ? color : 'none'} stroke={color} strokeWidth={1.8} />
      <Path
        d="M4 20.5c.8-4 4-6 8-6s7.2 2 8 6"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** Placeholder picture for events without an image. */
export function ImagePlaceholderIcon({ size = 40, color = colors.sage }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={3} y={5} width={18} height={14} rx={2} fill="none" stroke={color} strokeWidth={1.6} />
      <Circle cx={9} cy={10} r={1.6} fill={color} />
      <Path d="M4 17l5-5 4 4 3-3 4 4" fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
    </Svg>
  );
}
