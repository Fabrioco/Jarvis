import { View } from 'react-native';
import {
  useSharedValue,
  useDerivedValue,
  withTiming,
  withRepeat,
  Easing,
  useAnimatedReaction,
  cancelAnimation,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { useEffect } from 'react';

import { useTheme } from '@/lib/theme';
import { SEMANTIC_HEX } from '@/components/jarvis/theme';
import { useMotion } from '@/lib/motion';

const BAR_HEIGHTS = [10, 18, 26, 34, 42, 34, 46, 30, 22, 38, 48, 36, 26, 40, 32, 20, 28, 16, 22, 12];
const BAR_COUNT = BAR_HEIGHTS.length;
const BAR_WIDTH = 6;
const BAR_GAP = 6;
const CANVAS_HEIGHT = 64;
const CANVAS_WIDTH = BAR_COUNT * BAR_WIDTH + (BAR_COUNT - 1) * BAR_GAP;

type Props = {
  listening: boolean;
};

let SkiaCanvas: any = null;
let SkiaRoundedRect: any = null;
let SkiaBlurMask: any = null;
let skiaAvailable = false;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const skia = require('@shopify/react-native-skia') as any;
  SkiaCanvas = skia.Canvas;
  SkiaRoundedRect = skia.RoundedRect;
  SkiaBlurMask = skia.BlurMask;
  skiaAvailable = !!(SkiaCanvas && SkiaRoundedRect && SkiaBlurMask);
} catch {
  skiaAvailable = false;
}

function SkiaBar({
  index,
  baseHeight,
  phase,
  listening,
  reduced,
  color,
  mutedColor,
}: {
  index: number;
  baseHeight: number;
  phase: SharedValue<number>;
  listening: SharedValue<number>;
  reduced: boolean;
  color: string;
  mutedColor: string;
}) {
  const minH = Math.max(6, Math.round(baseHeight * 0.3));

  const y = useDerivedValue(() => {
    const active = listening.value > 0.5 && !reduced;
    const wave = Math.sin(phase.value * Math.PI * 2 + (index / BAR_COUNT) * Math.PI * 2);
    const h = active ? minH + (baseHeight - minH) * (wave * 0.5 + 0.5) : minH;
    return (CANVAS_HEIGHT - h) / 2;
  });

  const h = useDerivedValue(() => {
    const active = listening.value > 0.5 && !reduced;
    const wave = Math.sin(phase.value * Math.PI * 2 + (index / BAR_COUNT) * Math.PI * 2);
    return active ? minH + (baseHeight - minH) * (wave * 0.5 + 0.5) : minH;
  });

  const barColor = useDerivedValue(() => (listening.value > 0.5 ? color : mutedColor));

  if (!SkiaRoundedRect || !SkiaBlurMask) return null;

  return (
    <SkiaRoundedRect
      x={index * (BAR_WIDTH + BAR_GAP)}
      y={y}
      width={BAR_WIDTH}
      height={h}
      r={3}
      color={barColor}
    >
      <SkiaBlurMask blur={1.5} style="normal" />
    </SkiaRoundedRect>
  );
}

export function VoiceWave({ listening }: Props) {
  const { mode } = useTheme();
  const { reduced } = useMotion();
  const hex = SEMANTIC_HEX[mode];

  const phase = useSharedValue(0);
  const listeningSV = useSharedValue(listening ? 1 : 0);

  useEffect(() => {
    listeningSV.value = withTiming(listening ? 1 : 0, { duration: 200 });
  }, [listening, listeningSV]);

  useAnimatedReaction(
    () => ({ active: listeningSV.value > 0.5, reduced }),
    (current, previous) => {
      if (current.active && !current.reduced && (!previous || !previous.active || previous.reduced)) {
        cancelAnimation(phase);
        phase.value = 0;
        phase.value = withRepeat(
          withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
          -1,
          false
        );
      } else if ((!current.active || current.reduced) && previous?.active && !previous.reduced) {
        cancelAnimation(phase);
        phase.value = withTiming(0, { duration: 200 });
      } else if (!current.active || current.reduced) {
        cancelAnimation(phase);
        phase.value = 0;
      }
    }
  );

  if (!skiaAvailable || !SkiaCanvas) {
    return (
      <View className="h-20 flex-row items-center justify-center gap-1.5">
        {BAR_HEIGHTS.map((baseHeight, i) => {
          const minH = Math.max(6, Math.round(baseHeight * 0.3));
          return (
            <View
              key={i}
              style={{
                width: BAR_WIDTH,
                height: listening ? baseHeight : minH,
                borderRadius: 3,
                backgroundColor: listening ? hex.primary : hex['fg-muted'],
                opacity: listening ? 0.9 : 0.7,
              }}
            />
          );
        })}
      </View>
    );
  }

  return (
    <View className="h-20 items-center justify-center">
      <SkiaCanvas style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}>
        {BAR_HEIGHTS.map((baseHeight, i) => (
          <SkiaBar
            key={i}
            index={i}
            baseHeight={baseHeight}
            phase={phase}
            listening={listeningSV}
            reduced={reduced}
            color={hex.primary}
            mutedColor={hex['fg-muted']}
          />
        ))}
      </SkiaCanvas>
    </View>
  );
}
