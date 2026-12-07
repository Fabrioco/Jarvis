import React, { useEffect } from 'react';
import { useWindowDimensions, View, StyleSheet } from 'react-native';
import {
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
  useDerivedValue,
} from 'react-native-reanimated';

import { MonoText } from './mono-text';
import { SEMANTIC_HEX } from './theme';
import { useTheme } from '@/lib/theme';

type SkiaExports = {
  Canvas: any;
  Circle: any;
  Group: any;
  BlurMask: any;
  vec: any;
};

let Skia: SkiaExports | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const skia = require('@shopify/react-native-skia') as SkiaExports;
  if (skia?.Canvas && skia?.Circle && skia?.vec) {
    Skia = skia;
  }
} catch {
  Skia = null;
}

function FallbackCore() {
  const { width } = useWindowDimensions();
  const { mode } = useTheme();
  const size = Math.min(Math.max(width * 0.76, 252), 314);
  const colors = SEMANTIC_HEX[mode];
  const ACCENT = colors.accent;
  const FG = colors.fg;
  const SUCCESS = colors.success;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute',
          width: size * 0.9,
          height: size * 0.9,
          borderRadius: (size * 0.9) / 2,
          borderWidth: 1.5,
          borderColor: ACCENT + '66',
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size * 0.76,
          height: size * 0.76,
          borderRadius: (size * 0.76) / 2,
          borderWidth: 1,
          borderColor: FG + '44',
        }}
      />
      <View
        style={[
          StyleSheet.absoluteFill,
          { alignItems: 'center', justifyContent: 'center' },
        ]}
        pointerEvents="none"
      >
        <View
          style={{
            width: size * 0.46,
            height: size * 0.46,
            borderRadius: size * 0.23,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: ACCENT + '4D',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <MonoText className="text-[8px] uppercase tracking-[0.3em]" style={{ color: colors['fg-muted'] }}>
            Core // HUD
          </MonoText>
          <MonoText
            className="mt-1 font-semibold"
            style={{ fontSize: Math.round(size * 0.057), letterSpacing: 2.2, color: FG }}
          >
            J.A.R.V.I.S
          </MonoText>
          <View className="mt-1.5 flex-row items-center gap-1">
            <View className="h-1 w-1 rounded-full" style={{ backgroundColor: SUCCESS }} />
            <MonoText className="text-[8px] uppercase tracking-[0.2em]" style={{ color: SUCCESS }}>
              Engine Ativa
            </MonoText>
          </View>
        </View>
      </View>
    </View>
  );
}

function SkiaCore() {
  const { width } = useWindowDimensions();
  const { mode } = useTheme();
  const size = Math.min(Math.max(width * 0.76, 252), 314);
  const colors = SEMANTIC_HEX[mode];
  const ACCENT = colors.accent;
  const FG = colors.fg;
  const SUCCESS = colors.success;

  const rotationA = useSharedValue(0);
  const rotationB = useSharedValue(0);
  const pulse = useSharedValue(0);

  useEffect(() => {
    rotationA.value = withRepeat(withTiming(2 * Math.PI, { duration: 8000, easing: Easing.linear }), -1, false);
    rotationB.value = withRepeat(withTiming(-2 * Math.PI, { duration: 12000, easing: Easing.linear }), -1, false);
    pulse.value = withRepeat(withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [pulse, rotationA, rotationB]);

  const { Canvas, Circle, Group, BlurMask, vec } = Skia!;
  const center = vec(size / 2, size / 2);
  const rotateA = useDerivedValue(() => [{ rotate: rotationA.value }]);
  const rotateB = useDerivedValue(() => [{ rotate: rotationB.value }]);
  const pulseRadius = useDerivedValue(() => size * 0.22 + pulse.value * 5);
  const pulseOpacity = useDerivedValue(() => 0.1 + pulse.value * 0.1);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Canvas style={{ width: size, height: size }}>
        <Circle c={center} r={size * 0.4} color={ACCENT} opacity={0.05}>
          <BlurMask blur={20} style="normal" />
        </Circle>

        <Group origin={center} transform={rotateA}>
          <Circle c={{ x: size / 2, y: size / 2 }} r={size * 0.45} color={ACCENT} style="stroke" strokeWidth={2} strokeCap="round">
            <BlurMask blur={3} style="normal" />
          </Circle>
        </Group>

        <Group origin={center} transform={rotateB}>
          <Circle c={{ x: size / 2, y: size / 2 }} r={size * 0.38} color={FG} style="stroke" strokeWidth={1.5} strokeCap="round" opacity={0.6}>
            <BlurMask blur={2} style="normal" />
          </Circle>
        </Group>

        <Circle c={center} r={pulseRadius} color={ACCENT} opacity={pulseOpacity}>
          <BlurMask blur={15} style="normal" />
        </Circle>

        <Circle c={center} r={size * 0.23} color={ACCENT} style="stroke" strokeWidth={1} opacity={0.3} />
      </Canvas>

      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]} pointerEvents="none">
        <View
          style={{
            width: size * 0.46,
            height: size * 0.46,
            borderRadius: size * 0.23,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: ACCENT + '4D',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <MonoText className="text-[8px] uppercase tracking-[0.3em]" style={{ color: colors['fg-muted'] }}>
            Core // SKIA
          </MonoText>
          <MonoText className="mt-1 font-semibold" style={{ fontSize: Math.round(size * 0.057), letterSpacing: 2.2, color: FG }}>
            J.A.R.V.I.S
          </MonoText>
          <View className="mt-1.5 flex-row items-center gap-1">
            <View className="h-1 w-1 rounded-full" style={{ backgroundColor: SUCCESS }} />
            <MonoText className="text-[8px] uppercase tracking-[0.2em]" style={{ color: SUCCESS }}>
              Engine Ativa
            </MonoText>
          </View>
        </View>
      </View>
    </View>
  );
}

export function JarvisSkiaCore() {
  if (!Skia) {
    return <FallbackCore />;
  }
  return <SkiaCore />;
}
