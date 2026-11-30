import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import {
  initialWindowMetrics,
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        <Text accessibilityRole="header" style={styles.title}>
          购物清单
        </Text>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>还没有商品</Text>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f6f6ef',
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  title: {
    color: '#172b21',
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -1,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: '#4a5c50',
    fontSize: 18,
    fontWeight: '600',
  },
});
