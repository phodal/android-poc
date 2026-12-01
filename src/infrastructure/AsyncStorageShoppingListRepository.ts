import { ShoppingListRepository } from '../application/ShoppingListRepository';
import { Item, isCategory } from '../domain/Item';

/** The subset of AsyncStorage this repository depends on. */
export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export const SHOPPING_LIST_STORAGE_KEY = '@pocketlist/shopping-list';

export class AsyncStorageShoppingListRepository implements ShoppingListRepository {
  private readonly storage: KeyValueStorage;
  private readonly key: string;

  constructor(storage: KeyValueStorage, key = SHOPPING_LIST_STORAGE_KEY) {
    this.storage = storage;
    this.key = key;
  }

  async load(): Promise<Item[]> {
    const raw = await this.storage.getItem(this.key);
    if (raw === null) {
      return [];
    }
    return parseStoredItems(raw);
  }

  async save(items: readonly Item[]): Promise<void> {
    await this.storage.setItem(this.key, JSON.stringify(items));
  }
}

function parseStoredItems(raw: string): Item[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed.filter(isStoredItem);
}

function isStoredItem(value: unknown): value is Item {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    typeof record.name === 'string' &&
    typeof record.quantity === 'number' &&
    isCategory(record.category)
  );
}
