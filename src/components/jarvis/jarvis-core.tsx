import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { MonoText } from './mono-text';
import { SEMANTIC_HEX } from './theme';
import { useTheme } from '@/lib/theme';

const TICK_COUNT = 60;

type ParticleSpec = {
  radius: number;
  offset: number;
  direction: 1 | -1;
  size: number;
  color: string;
};

type ParticleProps = Omit<ParticleSpec, 'radius'> & {
  progress: SharedValue<number>;
  orbitRadius: number;
};

function Particle({ progress, orbitRadius, offset, direction, size, color }: ParticleProps) {
  const style = useAnimatedStyle(() => {
    const angle = progress.value * Math.PI * 2 * direction + offset;
    const twinkle = 0.3 + 0.7 * Math.abs(Math.sin(progress.value * Math.PI * 2 + offset));

    return {
      opacity: twinkle,
      transform: [
        { translateX: Math.cos(angle) * orbitRadius },
        { translateY: Math.sin(angle) * orbitRadius },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: '50%',
          top: '50%',
          marginLeft: -size / 2,
          marginTop: -size / 2,
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

export function JarvisCore() {
  const { width } = useWindowDimensions();
  const { mode } = useTheme();
  const size = Math.min(Math.max(width * 0.76, 252), 314);
  const reduced = useReducedMotion();

  // Cores do tema atual
  const colors = SEMANTIC_HEX[mode];
  const ACCENT_COLOR = colors.accent;
  const FG_COLOR = colors.fg;
  const SUCCESS_COLOR = colors.success;
  const RING_COLOR = colors.border;
  const SURFACE_COLOR = colors.surface;
  const FG_MUTED_COLOR = colors['fg-muted'];

  // Partículas com cores do tema atual
  const PARTICLE_COLORS = [ACCENT_COLOR, FG_COLOR, SUCCESS_COLOR];
  const PARTICLES = Array.from({ length: 8 }, (_, index) => ({
    radius: [0.34, 0.4, 0.46][index % 3],
    offset: (index / 8) * Math.PI * 2,
    direction: (index % 2 === 0 ? 1 : -1) as 1 | -1,
    size: index % 3 === 0 ? 3 : 2,
    color: PARTICLE_COLORS[index % 3],
  }));

  const spinA = useSharedValue(0);
  const spinB = useSharedValue(0);
  const spinC = useSharedValue(0);
  const sweep = useSharedValue(0);
  const breathe = useSharedValue(0);
  const orbit = useSharedValue(0);
  const rippleA = useSharedValue(0);
  const rippleB = useSharedValue(0);

  useEffect(() => {
    if (reduced) {
      spinA.value = 0;
      spinB.value = 0;
      spinC.value = 0;
      sweep.value = 0;
      breathe.value = 0;
      orbit.value = 0;
      rippleA.value = 0;
      rippleB.value = 0;
      return;
    }

    spinA.value = withRepeat(
      withTiming(360, { duration: 26000, easing: Easing.linear }),
      -1,
      false,
    );
    spinB.value = withRepeat(
      withTiming(-360, { duration: 36000, easing: Easing.linear }),
      -1,
      false,
    );
    spinC.value = withRepeat(
      withTiming(360, { duration: 54000, easing: Easing.linear }),
      -1,
      false,
    );
    sweep.value = withRepeat(withTiming(360, { duration: 14000, easing: Easing.linear }), -1, false);
    breathe.value = withRepeat(
      withTiming(1, { duration: 3600, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
    orbit.value = withRepeat(withTiming(1, { duration: 22000, easing: Easing.linear }), -1, false);
    rippleA.value = withRepeat(
      withTiming(1, { duration: 4200, easing: Easing.out(Easing.cubic) }),
      -1,
      false,
    );
    rippleB.value = withDelay(
      2100,
      withRepeat(
        withTiming(1, { duration: 4200, easing: Easing.out(Easing.cubic) }),
        -1,
        false,
      ),
    );
  }, [breathe, orbit, reduced, rippleA, rippleB, spinA, spinB, spinC, sweep]);

  const arcAStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spinA.value}deg` }],
  }));
  const arcBStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spinB.value}deg` }],
  }));
  const arcCStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spinC.value}deg` }],
  }));
  const sweepStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sweep.value}deg` }],
  }));
  const discStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + breathe.value * 0.014 }],
  }));
  const rippleAStyle = useAnimatedStyle(() => ({
    opacity: 0.32 * (1 - rippleA.value),
    transform: [{ scale: 0.9 + rippleA.value * 0.12 }],
  }));
  const rippleBStyle = useAnimatedStyle(() => ({
    opacity: 0.32 * (1 - rippleB.value),
    transform: [{ scale: 0.9 + rippleB.value * 0.12 }],
  }));

  const disc = size * 0.46;

  const center = (diameter: number) => ({
    position: 'absolute' as const,
    width: diameter,
    height: diameter,
    left: (size - diameter) / 2,
    top: (size - diameter) / 2,
  });

  const ring = (diameter: number, color: string, borderWidth = 1) => ({
    ...center(diameter),
    borderRadius: diameter / 2,
    borderWidth,
    borderColor: color,
  });

  // Helper para adicionar opacidade hex (00-FF)
  const withOpacity = (hex: string, opacity: number) => {
    const alpha = Math.round(opacity * 255).toString(16).padStart(2, '0').toUpperCase();
    return hex + alpha;
  };

  return (
    <View className="items-center" style={{ backgroundColor: 'transparent' }}>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel="Núcleo do JARVIS, sistema ativo"
        style={{ width: size, height: size }}
      >
        {/* Anel externo sutil */}
        <View pointerEvents="none" style={ring(size * 0.995, withOpacity(RING_COLOR, 0.5), 0.5)} />
        <View pointerEvents="none" style={ring(size * 0.86, withOpacity(ACCENT_COLOR, 0.07), 0.5)} />
        <View pointerEvents="none" style={ring(size * 0.66, withOpacity(FG_COLOR, 0.08), 0.5)} />

        {/* Escala de precisão */}
        {Array.from({ length: TICK_COUNT }).map((_, index) => {
          const major = index % 5 === 0;

          return (
            <View
              key={index}
              pointerEvents="none"
              style={{
                position: 'absolute',
                width: size,
                height: size,
                transform: [{ rotate: `${index * (360 / TICK_COUNT)}deg` }],
              }}
            >
              <View
                style={{
                  position: 'absolute',
                  top: 1,
                  left: size / 2 - 0.5,
                  width: major ? 1.5 : 1,
                  height: major ? 7 : 3,
                  backgroundColor: major ? withOpacity(ACCENT_COLOR, 0.5) : withOpacity(FG_COLOR, 0.2),
                }}
              />
            </View>
          );
        })}

        {/* Anéis com rotação independente */}
        <Animated.View
          pointerEvents="none"
          style={[
            ring(size * 0.92, 'transparent', 1.5),
            {
              borderTopColor: withOpacity(ACCENT_COLOR, 0.85),
              borderRightColor: withOpacity(ACCENT_COLOR, 0.16),
            },
            arcAStyle,
          ]}
        />
        <Animated.View
          pointerEvents="none"
          style={[
            ring(size * 0.78, 'transparent', 1.5),
            {
              borderBottomColor: withOpacity(FG_COLOR, 0.8),
              borderLeftColor: withOpacity(FG_COLOR, 0.14),
            },
            arcBStyle,
          ]}
        />
        <Animated.View
          pointerEvents="none"
          style={[
            ring(size * 0.62, 'transparent', 1),
            { borderTopColor: withOpacity(SUCCESS_COLOR, 0.45) },
            arcCStyle,
          ]}
        />

        {/* Varredura de radar */}
        {reduced ? null : (
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, sweepStyle]}
          >
            <View
              style={{
                position: 'absolute',
                left: size / 2,
                top: size / 2 - 0.5,
                width: size / 2 - 4,
                height: 1,
                backgroundColor: withOpacity(ACCENT_COLOR, 0.55),
              }}
            />
          </Animated.View>
        )}

        {/* Pulsos de energia */}
        {reduced ? null : (
          <>
            <Animated.View
              pointerEvents="none"
              style={[
                ring(size * 0.9, withOpacity(ACCENT_COLOR, 0.4)),
                rippleAStyle,
              ]}
            />
            <Animated.View
              pointerEvents="none"
              style={[
                ring(size * 0.9, withOpacity(FG_COLOR, 0.3)),
                rippleBStyle,
              ]}
            />
          </>
        )}

        {/* Núcleo central */}
        <Animated.View
          style={[
            center(disc),
            {
              borderRadius: disc / 2,
              backgroundColor: SURFACE_COLOR,
              borderWidth: 1,
              borderColor: withOpacity(ACCENT_COLOR, 0.3),
            },
            discStyle,
          ]}
        >
          <View
            style={{
              flex: 1,
              borderRadius: disc / 2,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: disc * 0.5,
                backgroundColor: withOpacity(FG_COLOR, 0.07),
              }}
            />
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: 6,
                left: 6,
                right: 6,
                bottom: 6,
                borderRadius: disc / 2,
                borderWidth: 1,
                borderColor: withOpacity(ACCENT_COLOR, 0.09),
              }}
            />

            <MonoText className="text-[8px] uppercase tracking-[0.3em]" style={{ color: FG_MUTED_COLOR }}>
              Core // 01
            </MonoText>
            <MonoText
              className="mt-1 font-semibold"
              style={{ fontSize: Math.round(size * 0.057), letterSpacing: 2.2, color: FG_COLOR }}
            >
              J.A.R.V.I.S
            </MonoText>
            <View
              className="mt-1.5 h-px w-7"
              style={{ backgroundColor: withOpacity(ACCENT_COLOR, 0.35) }}
            />
            <View className="mt-1.5 flex-row items-center gap-1">
              <View
                className="h-1 w-1 rounded-full"
                style={{ backgroundColor: SUCCESS_COLOR }}
              />
              <MonoText className="text-[8px] uppercase tracking-[0.2em]" style={{ color: SUCCESS_COLOR }}>
                Sistema Ativo
              </MonoText>
            </View>
          </View>
        </Animated.View>

        {/* Partículas em órbita */}
        {PARTICLES.map((particle, index) => (
          <Particle
            key={index}
            progress={orbit}
            orbitRadius={size * particle.radius}
            offset={particle.offset}
            direction={particle.direction}
            size={particle.size}
            color={particle.color}
          />
        ))}

        {/* Marcadores cardinais */}
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: size / 2 - 0.5,
            width: 1,
            height: 5,
            backgroundColor: withOpacity(ACCENT_COLOR, 0.3),
          }}
        />
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            bottom: 0,
            left: size / 2 - 0.5,
            width: 1,
            height: 5,
            backgroundColor: withOpacity(ACCENT_COLOR, 0.3),
          }}
        />
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            top: size / 2 - 0.5,
            width: 5,
            height: 1,
            backgroundColor: withOpacity(ACCENT_COLOR, 0.3),
          }}
        />
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            right: 0,
            top: size / 2 - 0.5,
            width: 5,
            height: 1,
            backgroundColor: withOpacity(ACCENT_COLOR, 0.3),
          }}
        />

        {/* Telemetria de canto */}
        <MonoText className="absolute left-1 top-1.5 text-[8px] tracking-[0.16em]" style={{ color: FG_MUTED_COLOR }}>
          CORE.01
        </MonoText>
        <MonoText className="absolute right-1 top-1.5 text-[8px] tracking-[0.16em]" style={{ color: FG_MUTED_COLOR }}>
          SYNC 99.8%
        </MonoText>
        <MonoText className="absolute bottom-1.5 left-1 text-[8px] tracking-[0.16em]" style={{ color: FG_MUTED_COLOR }}>
          ORBIT 07
        </MonoText>
        <MonoText className="absolute bottom-1.5 right-1 text-[8px] tracking-[0.16em]" style={{ color: FG_MUTED_COLOR }}>
          MOCK
        </MonoText>
      </View>

      {/* Base holográfica + conexão com o painel de status */}
      <View className="items-center" style={{ marginTop: 1 }}>
        <View className="flex-row items-center">
          <View
            style={{
              width: size * 0.18,
              height: 1,
              backgroundColor: withOpacity(ACCENT_COLOR, 0.45),
            }}
          />
          <View
            className="mx-1.5 h-1 w-1 rotate-45"
            style={{ backgroundColor: withOpacity(ACCENT_COLOR, 0.6) }}
          />
          <View
            style={{
              width: size * 0.18,
              height: 1,
              backgroundColor: withOpacity(ACCENT_COLOR, 0.45),
            }}
          />
        </View>
        <View
          style={{
            width: 1,
            height: 14,
            backgroundColor: withOpacity(RING_COLOR, 0.9),
          }}
        />
        <View
          className="h-1 w-1 rotate-45"
          style={{ backgroundColor: withOpacity(ACCENT_COLOR, 0.45) }}
        />
      </View>
    </View>
  );
}