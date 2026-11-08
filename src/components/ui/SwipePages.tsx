import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';

const PAGE_GAP = 16;

/** Native paging follows the finger and keeps tab taps and swipes in sync. */
export function SwipePages<T extends string>({ values, value, onChange, children, scrollPages = true }: {
  values: readonly T[];
  value: T;
  onChange: (value: T) => void;
  children: (value: T) => ReactNode;
  scrollPages?: boolean;
}) {
  const pager = useRef<ScrollView>(null);
  const previousWidth = useRef(0);
  const [width, setWidth] = useState(0);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const index = Math.max(0, values.indexOf(value));
  useEffect(() => {
    const resized = previousWidth.current !== width;
    previousWidth.current = width;
    const frame = requestAnimationFrame(() => pager.current?.scrollTo({ x: index * width, animated: !resized }));
    return () => cancelAnimationFrame(frame);
  }, [index, width]);

  return <View style={{ ...(scrollPages ? { flex: 1 } : { height: heights[value] ?? Math.max(1, ...Object.values(heights)) }), marginHorizontal: -PAGE_GAP / 2, overflow: 'hidden' }}
    onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
    {width > 0 ? <ScrollView ref={pager} horizontal pagingEnabled directionalLockEnabled nestedScrollEnabled
      showsHorizontalScrollIndicator={false} bounces={false} overScrollMode="never" style={{ flex: 1 }}
      contentContainerStyle={!scrollPages ? { alignItems: 'flex-start' } : undefined}
      onMomentumScrollEnd={({ nativeEvent }) => {
        const next = Math.max(0, Math.min(values.length - 1, Math.round(nativeEvent.contentOffset.x / width)));
        onChange(values[next]);
      }}>
      {values.map(page => scrollPages ? <ScrollView key={page} style={{ width }}
        contentContainerStyle={{ paddingHorizontal: PAGE_GAP / 2, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false} directionalLockEnabled nestedScrollEnabled keyboardShouldPersistTaps="handled">
        {children(page)}
      </ScrollView> : <View key={page} style={{ width, paddingHorizontal: PAGE_GAP / 2 }}
        onLayout={({ nativeEvent }) => {
          const height = nativeEvent.layout.height;
          setHeights(current => current[page] === height ? current : { ...current, [page]: height });
        }}>{children(page)}</View>)}
    </ScrollView> : null}
  </View>;
}
