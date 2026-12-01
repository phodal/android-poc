import { Item } from '../domain/Item';
import { ItemInput, ItemValidationErrors, validateItemInput } from '../domain/ItemInput';
import { ShoppingListRepository } from './ShoppingListRepository';

export type AddItemResult = { ok: true; items: Item[] } | { ok: false; errors: ItemValidationErrors };

export interface ShoppingListService {
  loadItems(): Promise<Item[]>;
  addItem(input: ItemInput): Promise<AddItemResult>;
}

export type IdGenerator = () => string;

export function createShoppingListService(
  repository: ShoppingListRepository,
  generateId: IdGenerator = generateItemId,
): ShoppingListService {
  return {
    async loadItems() {
      return repository.load();
    },

    async addItem(input) {
      const validation = validateItemInput(input);
      if (!validation.valid) {
        return { ok: false, errors: validation.errors };
      }

      const item: Item = {
        id: generateId(),
        name: validation.name,
        quantity: validation.quantity,
        category: validation.category,
      };
      const items = [...(await repository.load()), item];
      await repository.save(items);
      return { ok: true, items };
    },
  };
}

function generateItemId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
