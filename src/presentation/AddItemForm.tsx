import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { CATEGORIES, Category } from '../domain/Item';
import { ItemValidationErrors } from '../domain/ItemInput';
import { VALIDATION_MESSAGES } from './messages';

export interface AddItemFormValue {
  name: string;
  quantity: string;
  category: Category;
}

interface AddItemFormProps {
  value: AddItemFormValue;
  errors: ItemValidationErrors;
  disabled: boolean;
  onChange: (value: AddItemFormValue) => void;
  onSubmit: () => void;
}

export function createEmptyFormValue(): AddItemFormValue {
  return { name: '', quantity: '1', category: CATEGORIES[0] };
}

export function AddItemForm({ value, errors, disabled, onChange, onSubmit }: AddItemFormProps) {
  return (
    <View style={styles.form}>
      <TextInput
        accessibilityLabel="名称"
        placeholder="商品名称"
        value={value.name}
        onChangeText={(name) => onChange({ ...value, name })}
        editable={!disabled}
        style={styles.input}
      />
      {errors.name ? <ValidationError message={VALIDATION_MESSAGES[errors.name]} /> : null}

      <TextInput
        accessibilityLabel="数量"
        placeholder="1"
        keyboardType="number-pad"
        value={value.quantity}
        onChangeText={(quantity) => onChange({ ...value, quantity })}
        editable={!disabled}
        style={styles.input}
      />
      {errors.quantity ? <ValidationError message={VALIDATION_MESSAGES[errors.quantity]} /> : null}

      <Text style={styles.label}>分类</Text>
      <View style={styles.categories} accessibilityRole="radiogroup" accessibilityLabel="分类">
        {CATEGORIES.map((category) => {
          const selected = value.category === category;
          return (
            <Pressable
              key={category}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, disabled }}
              accessibilityLabel={`分类 ${category}`}
              onPress={() => onChange({ ...value, category })}
              disabled={disabled}
              style={[styles.chip, selected && styles.chipSelected]}>
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{category}</Text>
            </Pressable>
          );
        })}
      </View>
      {errors.category ? <ValidationError message={VALIDATION_MESSAGES[errors.category]} /> : null}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        onPress={onSubmit}
        disabled={disabled}
        style={styles.submit}>
        <Text style={styles.submitText}>添加</Text>
      </Pressable>
    </View>
  );
}

function ValidationError({ message }: { message: string }) {
  return (
    <Text accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.error}>
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#c9d3cb',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#172b21',
    backgroundColor: '#ffffff',
  },
  label: {
    fontSize: 14,
    color: '#4a5a50',
  },
  categories: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#c9d3cb',
    backgroundColor: '#ffffff',
  },
  chipSelected: {
    borderColor: '#1f7a4d',
    backgroundColor: '#e3f3ea',
  },
  chipText: {
    fontSize: 14,
    color: '#172b21',
  },
  chipTextSelected: {
    color: '#1f7a4d',
    fontWeight: '600',
  },
  submit: {
    marginTop: 4,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#1f7a4d',
  },
  submitText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  error: {
    color: '#b3261e',
    fontSize: 14,
  },
});
