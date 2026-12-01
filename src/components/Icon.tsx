import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName = 'dice' | 'history' | 'search' | 'close' | 'menu' | 'cards';

/** Thin line icons drawn with SVG so they look the same on every platform. */
export default function Icon({ name, size = 18, color = '#fff', stroke = 1.7 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  const p = { stroke: color, strokeWidth: stroke, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'dice' && (
        <>
          <Rect x="4" y="4" width="16" height="16" rx="3.5" {...p} />
          <Circle cx="9" cy="9" r="1.2" fill={color} />
          <Circle cx="15" cy="15" r="1.2" fill={color} />
          <Circle cx="15" cy="9" r="1.2" fill={color} />
          <Circle cx="9" cy="15" r="1.2" fill={color} />
        </>
      )}
      {name === 'history' && (
        <>
          <Path d="M4 12a8 8 0 1 0 2.4-5.7" {...p} />
          <Path d="M4 4v4h4" {...p} />
          <Path d="M12 8v4.5l3 2" {...p} />
        </>
      )}
      {name === 'search' && (
        <>
          <Circle cx="11" cy="11" r="6.5" {...p} />
          <Path d="M16 16l4 4" {...p} />
        </>
      )}
      {name === 'cards' && (
        <>
          <Rect x="3.5" y="6" width="10" height="14" rx="2" transform="rotate(-12 8.5 13)" {...p} />
          <Rect x="10.5" y="4" width="10" height="14" rx="2" transform="rotate(10 15.5 11)" {...p} />
        </>
      )}
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...p} />}
      {name === 'menu' && <Path d="M6 8h12M6 12h12M6 16h12" {...p} />}
    </Svg>
  );
}
