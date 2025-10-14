import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ScrollablePageWrapperProps {
  children: React.ReactNode;
  style?: any;
  contentContainerStyle?: any;
  showsVerticalScrollIndicator?: boolean;
  keyboardShouldPersistTaps?: 'always' | 'never' | 'handled';
  className?: string;
}

/**
 * Universal wrapper component that automatically handles footer spacing
 * for all pages that need to avoid the bottom navigation
 */
export function ScrollablePageWrapper({
  children,
  style,
  contentContainerStyle = {},
  showsVerticalScrollIndicator = false,
  keyboardShouldPersistTaps = 'handled',
  className,
  ...props
}: ScrollablePageWrapperProps) {
  const insets = useSafeAreaInsets();
  
  // Calculate footer padding: Footer height (72) + safe area + extra padding (20)
  const footerHeight = 72;
  const extraPadding = 20;
  const bottomPadding = footerHeight + Math.max(insets.bottom, 8) + extraPadding;

  return (
    <ScrollView
      className={className}
      style={[{ flex: 1 }, style]}
      contentContainerStyle={[
        {
          flexGrow: 1,
          paddingBottom: bottomPadding,
        },
        contentContainerStyle
      ]}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      {...props}
    >
      {children}
    </ScrollView>
  );
}

/**
 * Simple View wrapper that adds bottom padding without scroll behavior
 * Useful for pages that don't need scrolling but need footer spacing
 */
export function PageWrapper({
  children,
  style,
  className,
}: {
  children: React.ReactNode;
  style?: any;
  className?: string;
}) {
  const insets = useSafeAreaInsets();
  
  // Calculate footer padding
  const footerHeight = 72;
  const extraPadding = 20;
  const bottomPadding = footerHeight + Math.max(insets.bottom, 8) + extraPadding;

  return (
    <View
      className={className}
      style={[
        { flex: 1, paddingBottom: bottomPadding },
        style
      ]}
    >
      {children}
    </View>
  );
}
