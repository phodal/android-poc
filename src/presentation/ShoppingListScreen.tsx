import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ShoppingListService } from '../application/ShoppingListService';
import { ItemValidationErrors } from '../domain/ItemInput';
import { AddItemForm, createEmptyFormValue } from './AddItemForm';
import { LOAD_FAILED_MESSAGE, LOADING_MESSAGE, RETRY_LOAD_LABEL, RETRY_SAVE_LABEL, SAVE_FAILED_MESSAGE } from './messages';
import { PendingList } from './PendingList';
import { RetryBanner } from './RetryBanner';
import { useShoppingList } from './useShoppingList';

export function ShoppingListScreen({ service }: { service: ShoppingListService }) {
  const { status, items, saveFailed, saving, reload, submit } = useShoppingList(service);
  const [form, setForm] = useState(createEmptyFormValue);
  const [errors, setErrors] = useState<ItemValidationErrors>({});
  const busy = saving || status !== 'ready';

  const handleSubmit = async () => {
    if (busy) {
      return;
    }
    const outcome = await submit(form);
    if (outcome.type === 'saved') {
      setForm(createEmptyFormValue());
      setErrors({});
    } else if (outcome.type === 'invalid') {
      setErrors(outcome.errors);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text accessibilityRole="header" style={styles.heading}>
            PocketList
          </Text>
          <AddItemForm
            value={form}
            errors={errors}
            disabled={busy}
            onChange={(value) => {
              setForm(value);
            }}
            onSubmit={handleSubmit}
          />
          {status === 'loading' ? (
            <Text accessibilityRole="progressbar" accessibilityLabel={LOADING_MESSAGE} style={styles.status}>
              {LOADING_MESSAGE}
            </Text>
          ) : null}
          {status === 'failed' ? (
            <RetryBanner message={LOAD_FAILED_MESSAGE} retryLabel={RETRY_LOAD_LABEL} onRetry={reload} />
          ) : null}
          {saveFailed ? (
            <RetryBanner message={SAVE_FAILED_MESSAGE} retryLabel={RETRY_SAVE_LABEL} onRetry={handleSubmit} />
          ) : null}
          {status === 'ready' ? <PendingList items={items} /> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f6f6ef',
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    color: '#172b21',
  },
  status: {
    fontSize: 14,
    color: '#4a5a50',
  },
});
