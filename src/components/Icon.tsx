import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName = 'dice' | 'history' | 'search' | 'close' | 'menu' | 'cards' | 'settings' | 'help' | 'undo';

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
      {name === 'settings' && (
        <>
          <Circle cx="12" cy="12" r="3" {...p} />
          <Path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" {...p} />
          <Circle cx="12" cy="12" r="6.5" {...p} />
        </>
      )}
      {name === 'help' && (
        <>
          <Circle cx="12" cy="12" r="8.5" {...p} />
          <Path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6v.6" {...p} />
          <Circle cx="12" cy="16.8" r="0.9" fill={color} />
        </>
      )}
      {name === 'undo' && (
        <>
          <Path d="M8 8H14a5 5 0 0 1 0 10H9" {...p} />
          <Path d="M10.5 5L7.5 8l3 3" {...p} />
        </>
      )}
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...p} />}
      {name === 'menu' && <Path d="M6 8h12M6 12h12M6 16h12" {...p} />}
    </Svg>
  );
}
