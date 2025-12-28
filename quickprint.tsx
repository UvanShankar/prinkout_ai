import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import ScreenLayout from '@prinkout/components/ScreenLayout';
import QuickPrintPages from '@prinkout/screens/QuickPrintPages';
import { QuickPrintProvider } from '@prinkout/context/QuickPrintContext';
import { ErrorBoundary } from '@prinkout/components/ErrorBoundary';

export default function QuickPrint() {
  const navigation = useNavigation();

  return (
    <ScreenLayout
      header={
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Quick Print</Text>
          <View style={{ width: 24 }} />
        </View>
      }
    >
      <ErrorBoundary
        onError={(error, errorInfo) => {
          console.error('QuickPrint Error Boundary:', error, errorInfo);
        }}
      >
        <View style={{ backgroundColor: "transparent", maxHeight: "100%", justifyContent: "flex-end", display: "flex"}}>
          <QuickPrintProvider>
            <View style={styles.mainContainer}>
              <ScrollView
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
              >
                <QuickPrintPages />
              </ScrollView>
            </View>
          </QuickPrintProvider>
        </View>

      </ErrorBoundary>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    maxHeight: '90%',
    backgroundColor: '#f5f5f5',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
  },
  container: {
    paddingBottom: 50,
    padding: 16,
    minHeight: '90%',
  },
});