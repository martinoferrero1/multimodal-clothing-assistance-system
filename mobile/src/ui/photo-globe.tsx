import { useEffect, useMemo, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  View,
} from "react-native";
import { useIsFocused } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useApp } from "../core/state";
import { colors } from "./theme";

// Static references allow Metro to bundle a smaller selection for phones.
const photos = [
  require("../../assets/globe/0.webp"),
  require("../../assets/globe/1.webp"),
  require("../../assets/globe/3.webp"),
  require("../../assets/globe/5.webp"),
  require("../../assets/globe/7.webp"),
  require("../../assets/globe/8.webp"),
  require("../../assets/globe/10.webp"),
  require("../../assets/globe/12.webp"),
  require("../../assets/globe/14.webp"),
  require("../../assets/globe/15.webp"),
  require("../../assets/globe/17.webp"),
  require("../../assets/globe/19.webp"),
  require("../../assets/globe/21.webp"),
  require("../../assets/globe/22.webp"),
  require("../../assets/globe/24.webp"),
  require("../../assets/globe/26.webp"),
  require("../../assets/globe/28.webp"),
  require("../../assets/globe/29.webp"),
  require("../../assets/globe/31.webp"),
  require("../../assets/globe/33.webp"),
  require("../../assets/globe/35.webp"),
  require("../../assets/globe/36.webp"),
  require("../../assets/globe/38.webp"),
  require("../../assets/globe/40.webp"),
  require("../../assets/globe/42.webp"),
  require("../../assets/globe/43.webp"),
  require("../../assets/globe/45.webp"),
  require("../../assets/globe/47.webp"),
  require("../../assets/globe/49.webp"),
  require("../../assets/globe/50.webp"),
  require("../../assets/globe/52.webp"),
  require("../../assets/globe/54.webp"),
];
const steps = Array.from({ length: 37 }, (_, i) => i / 36);
const useNativeDriver = Platform.OS !== "web";

export function PhotoGlobe() {
  const { l } = useApp();
  const focused = useIsFocused();
  const [turn] = useState(() => new Animated.Value(0));
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) setPaused(value);
    });
    const event = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setPaused,
    );
    return () => {
      mounted = false;
      event.remove();
    };
  }, []);
  useEffect(() => {
    if (!focused || paused) return;
    let active = true;
    function spin(from: number) {
      if (!active) return;
      if (from >= 1) {
        turn.setValue(0);
        from = 0;
      }
      Animated.timing(turn, {
        toValue: 1,
        duration: 50000 * (1 - from),
        easing: Easing.linear,
        useNativeDriver,
        isInteraction: false,
      }).start(({ finished }) => {
        if (finished && active) {
          turn.setValue(0);
          spin(0);
        }
      });
    }
    turn.stopAnimation(spin);
    return () => {
      active = false;
      turn.stopAnimation();
    };
  }, [turn, focused, paused]);

  // Precompute a full revolution. Only transforms and opacity run per frame.
  const tiles = useMemo(
    () =>
      photos.map((source, index) => {
        const y = 1 - ((index + 0.5) * 2) / photos.length;
        const radius = Math.sqrt(1 - y * y);
        const angles = steps.map(
          (t) => index * Math.PI * (3 - Math.sqrt(5)) + t * 2 * Math.PI,
        );
        const depth = angles.map((angle) => Math.cos(angle) * radius);
        const interpolate = (outputRange: number[]) =>
          turn.interpolate({ inputRange: steps, outputRange });
        return (
          <Animated.Image
            key={index}
            accessible={false}
            source={source}
            style={{
              position: "absolute",
              width: 36,
              height: 46,
              opacity: interpolate(
                depth.map((d) => 0.08 + 0.92 * ((d + 1) / 2) ** 1.5),
              ),
              transform: [
                {
                  translateX: interpolate(
                    angles.map((a) => Math.sin(a) * radius * 108),
                  ),
                },
                { translateY: y * 108 },
                {
                  rotateY: turn.interpolate({
                    inputRange: [0, 1],
                    outputRange: [angles[0] + "rad", angles[36] + "rad"],
                  }),
                },
                { rotateX: -Math.asin(y) + "rad" },
              ],
            }}
          />
        );
      }),
    [turn],
  );
  return (
    <View
      style={{ height: 254, alignItems: "center", justifyContent: "center" }}
    >
      {tiles}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          paused
            ? l("Girar esfera", "Rotate sphere")
            : l("Pausar esfera", "Pause sphere")
        }
        onPress={() => setPaused((v) => !v)}
        style={{ position: "absolute", right: 0, bottom: 0, padding: 14 }}
      >
        <Ionicons
          name={paused ? "play-outline" : "pause-outline"}
          size={18}
          color={colors.muted}
        />
      </Pressable>
    </View>
  );
}
