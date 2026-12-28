import React, { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, ScrollView, type ScrollViewProps, type TextInput } from 'react-native';

export const FocusField = createContext<
  (input: React.ComponentRef<typeof TextInput> | null) => void
>(() => {});

// Android may resize the window or overlay it (especially inside a transparent Modal).
// Measure the remaining overlap so a resized window never gets a second keyboard inset.
export function FormScroll({ children, ...props }: ScrollViewProps) {
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const field = useRef<React.ComponentRef<typeof TextInput> | null>(null);
  const keyboardTop = useRef(Infinity);
  const [overlap, setOverlap] = useState(0);
  const reveal = useCallback(() => {
    requestAnimationFrame(() => {
      const input = field.current;
      if (!input) return;
      scroll.current?.getNativeScrollRef()?.measureInWindow((_, top, _width, height) => {
        if (!height || input !== field.current) return;
        const bottom = Math.min(top + height, keyboardTop.current);
        setOverlap(Math.max(0, top + height - bottom));
        scroll.current?.getInnerViewRef()?.measureInWindow((_, contentTop) => {
          input.measureInWindow((_, y, _width, h) => {
            if (!h || input !== field.current) return;
            const below = y + h + 16 - bottom;
            const above = y - top - 12;
            const delta = below > 0 ? below : Math.min(0, above);
            if (Math.abs(delta) > 1)
              scroll.current?.scrollTo({
                y: Math.max(0, top - contentTop + delta),
                animated: false,
              });
          });
        });
      });
    });
  }, []);
  const focus = useCallback(
    (input: React.ComponentRef<typeof TextInput> | null) => {
      field.current = input;
      if (input) reveal();
    },
    [reveal],
  );
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (event) => {
      keyboardTop.current = event.endCoordinates.screenY;
      reveal();
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      keyboardTop.current = Infinity;
      setOverlap(0);
    });
    return () => {
      show.remove();
      hide.remove();
      field.current = null;
    };
  }, [reveal]);
  return (
    <FocusField.Provider value={focus}>
      <ScrollView
        {...props}
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        onLayout={reveal}
        onContentSizeChange={reveal}
        contentContainerStyle={[
          props.contentContainerStyle,
          overlap > 0 && { paddingBottom: overlap + 40 },
        ]}
      >
        {children}
      </ScrollView>
    </FocusField.Provider>
  );
}
