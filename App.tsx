import AsyncStorage from '@react-native-async-storage/async-storage';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';
import { createShoppingListService } from './src/application/ShoppingListService';
import { AsyncStorageShoppingListRepository } from './src/infrastructure/AsyncStorageShoppingListRepository';
import { ShoppingListScreen } from './src/presentation/ShoppingListScreen';

const shoppingListService = createShoppingListService(
  new AsyncStorageShoppingListRepository(AsyncStorage),
);

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <ShoppingListScreen service={shoppingListService} />
    </SafeAreaProvider>
  );
}
