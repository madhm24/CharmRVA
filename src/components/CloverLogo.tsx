import Svg, { G, Path } from 'react-native-svg';
import { colors } from '@/lib/theme';

// One heart-shaped leaf in a 100x100 box, tip near the center (50, 50), lobes pointing up.
// Four copies rotated 90° apart make the clover.
const LEAF =
  'M50 47.5 C45.4 38.3 27 31.4 27 19.9 C27 -0.8 47.7 1.5 50 11.62 ' +
  'C52.3 1.5 73 -0.8 73 19.9 C73 31.4 54.6 38.3 50 47.5 Z';

const STEM = 'M50 50 Q60 90 84 96';

type Props = {
  size?: number;
  color?: string;
};

export function CloverLogo({ size = 96, color = colors.sageDark }: Props) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="-1 -1 102 102"
      accessibilityRole="image"
      accessibilityLabel="Charm RVA four-leaf clover"
    >
      <Path d={STEM} stroke={color} strokeWidth={5.5} strokeLinecap="round" fill="none" />
      <G fill={color}>
        {[0, 90, 180, 270].map((angle) => (
          <Path key={angle} d={LEAF} transform={`rotate(${angle} 50 50)`} />
        ))}
      </G>
    </Svg>
  );
}
