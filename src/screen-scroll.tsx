import { useState, type ReactNode } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type ScreenScrollProps = {
  children: ReactNode;
  /** Screen colour. */
  style?: StyleProp<ViewStyle>;
  /** Space taken by the home indicator. Pass useSafeAreaInsets().bottom. */
  bottomInset?: number;
};

const BOTTOM_SPACE = 24;

/**
 * Centres the screen when everything fits.
 * When the content is taller than the phone, it starts at the top and scrolls.
 *
 * A centred view that cannot scroll pushes the top off the screen.
 * That hidden part stays hidden, because it was never inside a scroll.
 */
export function ScreenScroll({
  children,
  style,
  bottomInset = 0,
}: ScreenScrollProps) {
  const [frameHeight, setFrameHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const paddingBottom = bottomInset + BOTTOM_SPACE;
  const overflows =
    frameHeight > 0 && contentHeight + paddingBottom > frameHeight;

  function onFrameLayout(event: LayoutChangeEvent) {
    setFrameHeight(event.nativeEvent.layout.height);
  }

  function onContentLayout(event: LayoutChangeEvent) {
    setContentHeight(event.nativeEvent.layout.height);
  }

  return (
    <View
      testID="screen-scroll-frame"
      style={[styles.frame, style]}
      onLayout={onFrameLayout}
    >
      <ScrollView
        testID="screen-scroll"
        style={styles.frame}
        contentContainerStyle={[
          styles.content,
          { paddingBottom },
          overflows ? styles.fromTop : styles.centred,
          overflows || frameHeight === 0 ? null : { minHeight: frameHeight },
        ]}
        keyboardShouldPersistTaps="handled"
        scrollEnabled={overflows}
      >
        <View
          testID="screen-scroll-content"
          style={styles.block}
          onLayout={onContentLayout}
        >
          {children}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
  },
  centred: {
    justifyContent: 'center',
  },
  fromTop: {
    justifyContent: 'flex-start',
  },
  block: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
});
