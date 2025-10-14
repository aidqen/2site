import { colors } from '@/constants/styles';
import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Footer component with navigation tabs
 */
export default function Footer() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  // Navigation items for the footer
  const navItems = [
    { icon: 'star', path: '/favorites' },
    { icon: 'home', path: '/home' },
    { icon: 'person', path: '/profile' },
  ];

  return (
    <View 
      className="absolute bottom-0 justify-around items-center w-full z-50"
      style={{
        flexDirection: 'row', 
        backgroundColor: colors.footer, 
        paddingBottom: Math.max(insets.bottom, 8), // Ensure minimum padding, use safe area if larger
        paddingTop: 8,
        elevation: 8, 
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: -2 }, 
        shadowOpacity: 0.1, 
        shadowRadius: 4
      }}
    >
      {navItems.map((item, index) => {
        const isActive = pathname === item.path;

        return (
          <Pressable
            key={index}
            className="flex-1 items-center justify-center"
            style={{ height: 56, marginVertical: 4 }} // Consistent button height with some margin
            onPress={() => router.push(item.path)}
          >
            <Ionicons
              name={item.icon}
              size={32}
              color={isActive ? '#FFFFFF' : '#4F8B96'}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
