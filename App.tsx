import {
  initialWindowMetrics,
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import { HelloWorldScreen } from './src/presentation/HelloWorldScreen';

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <HelloWorldScreen />
    </SafeAreaProvider>
  );
}
