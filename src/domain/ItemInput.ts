import { Category, isCategory } from './Item';

/** Raw form values as typed by the user, before validation. */
export interface ItemInput {
  name: string;
  quantity: string;
  category: Category;
}

export type ItemValidationErrorCode = 'name_required' | 'quantity_invalid' | 'category_invalid';

export type ItemValidationErrors = Partial<Record<keyof ItemInput, ItemValidationErrorCode>>;

export type ItemValidationResult =
  | { valid: true; name: string; quantity: number; category: Category }
  | { valid: false; errors: ItemValidationErrors };

/** Parses a quantity string into a positive integer, or null when it is not one. */
export function parseQuantity(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }
  const quantity = Number(trimmed);
  return Number.isSafeInteger(quantity) && quantity > 0 ? quantity : null;
}

export function validateItemInput(input: ItemInput): ItemValidationResult {
  const name = input.name.trim();
  const quantity = parseQuantity(input.quantity);
  const category = isCategory(input.category) ? input.category : null;
  const errors: ItemValidationErrors = {};

  if (name.length === 0) {
    errors.name = 'name_required';
  }
  if (quantity === null) {
    errors.quantity = 'quantity_invalid';
  }
  if (category === null) {
    errors.category = 'category_invalid';
  }

  if (name.length === 0 || quantity === null || category === null) {
    return { valid: false, errors };
  }
  return { valid: true, name, quantity, category };
}
