import {
  AsyncStorageShoppingListRepository,
  KeyValueStorage,
  SHOPPING_LIST_STORAGE_KEY,
} from '../../src/infrastructure/AsyncStorageShoppingListRepository';
import { Item } from '../../src/domain/Item';

class InMemoryKeyValueStorage implements KeyValueStorage {
  values = new Map<string, string>();

  async getItem(key: string): Promise<string | null> {
    return this.values.get(key) ?? null;
  }

  async setItem(key: string, value: string): Promise<void> {
    this.values.set(key, value);
  }
}

const milk: Item = { id: 'm1', name: '牛奶', quantity: 2, category: '食品' };
const detergent: Item = { id: 'd1', name: '洗洁精', quantity: 1, category: '清洁用品' };

function setup(storedValue?: string) {
  const storage = new InMemoryKeyValueStorage();
  if (storedValue !== undefined) {
    storage.values.set(SHOPPING_LIST_STORAGE_KEY, storedValue);
  }
  const repository = new AsyncStorageShoppingListRepository(storage);
  return { storage, repository };
}

test('test_empty_array_is_returned_when_storage_has_no_value', async () => {
  const { repository } = setup();

  await expect(repository.load()).resolves.toEqual([]);
});

test('test_items_are_returned_when_storage_has_valid_json', async () => {
  const { repository } = setup(JSON.stringify([milk, detergent]));

  await expect(repository.load()).resolves.toEqual([milk, detergent]);
});

test('test_empty_array_is_returned_when_storage_has_malformed_json', async () => {
  const { repository } = setup('{not json');

  await expect(repository.load()).resolves.toEqual([]);
});

test('test_empty_array_is_returned_when_storage_has_non_array_json', async () => {
  const { repository } = setup(JSON.stringify({ items: [milk] }));

  await expect(repository.load()).resolves.toEqual([]);
});

test('test_invalid_entries_are_skipped_when_storage_has_partially_invalid_data', async () => {
  const { repository } = setup(
    JSON.stringify([
      milk,
      { id: 'x1', name: '坏数据', quantity: '2', category: '食品' },
      { id: 'x2', name: '坏分类', quantity: 2, category: '饮料' },
      { id: 'x3', quantity: 2, category: '食品' },
      'text',
      null,
    ]),
  );

  await expect(repository.load()).resolves.toEqual([milk]);
});

test('test_items_are_written_as_json_when_saved', async () => {
  const { storage, repository } = setup();

  await repository.save([milk, detergent]);

  expect(storage.values.get(SHOPPING_LIST_STORAGE_KEY)).toBe(JSON.stringify([milk, detergent]));
  await expect(repository.load()).resolves.toEqual([milk, detergent]);
});

test('test_previous_value_is_replaced_when_saved_again', async () => {
  const { repository } = setup(JSON.stringify([milk]));

  await repository.save([detergent]);

  await expect(repository.load()).resolves.toEqual([detergent]);
});

test('test_custom_key_is_used_when_key_is_provided', async () => {
  const storage = new InMemoryKeyValueStorage();
  const repository = new AsyncStorageShoppingListRepository(storage, '@pocketlist/test');

  await repository.save([milk]);

  expect(storage.values.has('@pocketlist/test')).toBe(true);
  expect(storage.values.has(SHOPPING_LIST_STORAGE_KEY)).toBe(false);
});
