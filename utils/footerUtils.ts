import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Hook to get proper bottom padding for content that needs to avoid the footer
 * @returns Object with paddingBottom for FlatList/ScrollView contentContainerStyle
 */
export function useFooterPadding() {
  const insets = useSafeAreaInsets();
  
  // Footer height (72) + safe area bottom + extra padding (100)
  // 72 = 56 (button height) + 8 (top padding) + 8 (bottom padding)
  const footerHeight = 72;
  const extraPadding = 100;
  const totalPadding = footerHeight + Math.max(insets.bottom, 8) + extraPadding;
  
  return {
    paddingBottom: totalPadding,
    footerHeight: footerHeight + Math.max(insets.bottom, 8)
  };
}
