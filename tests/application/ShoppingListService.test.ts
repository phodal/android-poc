import { ShoppingListRepository } from '../../src/application/ShoppingListRepository';
import { createShoppingListService } from '../../src/application/ShoppingListService';
import { Item } from '../../src/domain/Item';

class InMemoryShoppingListRepository implements ShoppingListRepository {
  items: Item[] = [];
  saveCalls: readonly (readonly Item[])[] = [];
  saveError: Error | null = null;

  async load(): Promise<Item[]> {
    return [...this.items];
  }

  async save(items: readonly Item[]): Promise<void> {
    if (this.saveError) {
      throw this.saveError;
    }
    this.saveCalls = [...this.saveCalls, items];
    this.items = [...items];
  }
}

const milk = { name: '牛奶', quantity: '2', category: '食品' } as const;
const egg: Item = { id: 'egg', name: '鸡蛋', quantity: 12, category: '食品' };

function setup(initialItems: Item[] = []) {
  const repository = new InMemoryShoppingListRepository();
  repository.items = initialItems;
  let nextId = 0;
  const service = createShoppingListService(repository, () => `item-${++nextId}`);
  return { repository, service };
}

test('test_items_are_returned_when_list_is_loaded', async () => {
  const { service } = setup([egg]);

  await expect(service.loadItems()).resolves.toEqual([egg]);
});

test('test_empty_array_is_returned_when_nothing_is_stored', async () => {
  const { service } = setup();

  await expect(service.loadItems()).resolves.toEqual([]);
});

test('test_item_is_saved_when_input_is_valid', async () => {
  const { repository, service } = setup();

  const result = await service.addItem(milk);

  expect(result).toEqual({
    ok: true,
    items: [{ id: 'item-1', name: '牛奶', quantity: 2, category: '食品' }],
  });
  expect(repository.items).toEqual(result.ok ? result.items : []);
  expect(repository.saveCalls).toHaveLength(1);
});

test('test_name_is_trimmed_when_item_is_saved', async () => {
  const { repository, service } = setup();

  await service.addItem({ ...milk, name: '  牛奶 ' });

  expect(repository.items[0]?.name).toBe('牛奶');
});

test('test_existing_items_are_kept_when_new_item_is_added', async () => {
  const { repository, service } = setup([egg]);

  const result = await service.addItem(milk);

  expect(result).toEqual({
    ok: true,
    items: [egg, { id: 'item-1', name: '牛奶', quantity: 2, category: '食品' }],
  });
  expect(repository.items).toHaveLength(2);
});

test('test_nothing_is_saved_when_name_is_blank', async () => {
  const { repository, service } = setup();

  const result = await service.addItem({ ...milk, name: '   ' });

  expect(result).toEqual({ ok: false, errors: { name: 'name_required' } });
  expect(repository.saveCalls).toHaveLength(0);
  expect(repository.items).toEqual([]);
});

test('test_nothing_is_saved_when_quantity_is_not_a_positive_integer', async () => {
  const { repository, service } = setup();

  const result = await service.addItem({ ...milk, quantity: '0' });

  expect(result).toEqual({ ok: false, errors: { quantity: 'quantity_invalid' } });
  expect(repository.saveCalls).toHaveLength(0);
  expect(repository.items).toEqual([]);
});

test('test_error_is_propagated_when_storage_save_fails', async () => {
  const { repository, service } = setup([egg]);
  repository.saveError = new Error('disk full');

  await expect(service.addItem(milk)).rejects.toThrow('disk full');
  expect(repository.items).toEqual([egg]);
});
