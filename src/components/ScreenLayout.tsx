import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ScreenLayoutProps {
  header?: React.ReactNode;
  children: React.ReactNode;
  style?: object;
}

const ScreenLayout: React.FC<ScreenLayoutProps> = ({ header, children, style }) => {
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView style={[styles.safeArea, { paddingTop: insets.top, paddingBottom: insets.bottom }]}> 
      {header && <View style={styles.header}>{header}</View>}
      <View style={[styles.body, style]}>{children}</View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#bebebe',
  },
  header: {
    width: '100%',
    zIndex: 2,
  },
  body: {
    flex: 1,
    width: '100%',
    zIndex: 1,
  },
});

export default ScreenLayout; 