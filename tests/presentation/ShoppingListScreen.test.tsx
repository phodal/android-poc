import { act, fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import { ShoppingListRepository } from '../../src/application/ShoppingListRepository';
import { createShoppingListService, ShoppingListService } from '../../src/application/ShoppingListService';
import { Item } from '../../src/domain/Item';
import {
  EMPTY_LIST_MESSAGE,
  LOAD_FAILED_MESSAGE,
  RETRY_LOAD_LABEL,
  RETRY_SAVE_LABEL,
  SAVE_FAILED_MESSAGE,
} from '../../src/presentation/messages';
import { ShoppingListScreen } from '../../src/presentation/ShoppingListScreen';

jest.mock('react-native-safe-area-context', () => {
  return jest.requireActual('react-native-safe-area-context/jest/mock').default;
});

class InMemoryShoppingListRepository implements ShoppingListRepository {
  items: Item[] = [];
  saveError: Error | null = null;

  async load(): Promise<Item[]> {
    return [...this.items];
  }

  async save(items: readonly Item[]): Promise<void> {
    if (this.saveError) {
      throw this.saveError;
    }
    this.items = [...items];
  }
}

const milk: Item = { id: 'm1', name: '牛奶', quantity: 2, category: '食品' };
const egg: Item = { id: 'e1', name: '鸡蛋', quantity: 12, category: '食品' };

function setup(options: { items?: Item[]; saveError?: Error } = {}) {
  const repository = new InMemoryShoppingListRepository();
  repository.items = options.items ?? [];
  repository.saveError = options.saveError ?? null;
  let nextId = 0;
  const service = createShoppingListService(repository, () => `new-${++nextId}`);
  return { repository, service };
}

async function fillAndSubmit(
  user: ReturnType<typeof userEvent.setup>,
  input: { name: string; quantity: string },
) {
  // RNTL 14 fireEvent is async; each event must be awaited so React flushes
  // the previous change before the next one reads the controlled value.
  await fireEvent.changeText(screen.getByLabelText('名称'), input.name);
  await fireEvent.changeText(screen.getByLabelText('数量'), input.quantity);
  await user.press(screen.getByRole('button', { name: '添加' }));
}

test('test_empty_list_hint_is_shown_when_there_are_no_items', async () => {
  const { service } = setup();

  await render(<ShoppingListScreen service={service} />);

  expect(screen.getByRole('header', { name: '待购买' })).toBeOnTheScreen();
  expect(await screen.findByText(EMPTY_LIST_MESSAGE)).toBeOnTheScreen();
});

test('test_loading_indicator_is_shown_while_items_are_loading', async () => {
  let resolveLoad: (items: Item[]) => void = () => undefined;
  const service: ShoppingListService = {
    loadItems: () =>
      new Promise<Item[]>((resolve) => {
        resolveLoad = resolve;
      }),
    addItem: async () => ({ ok: true, items: [] }),
  };

  await render(<ShoppingListScreen service={service} />);

  expect(screen.getByRole('progressbar', { name: '正在加载清单…' })).toBeOnTheScreen();
  expect(screen.queryByRole('header', { name: '待购买' })).toBeNull();
  expect(screen.getByRole('button', { name: '添加' })).toBeDisabled();

  await act(async () => {
    resolveLoad([milk]);
  });

  expect(screen.queryByRole('progressbar')).toBeNull();
  expect(screen.getByText('牛奶')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: '添加' })).toBeEnabled();
});

test('test_items_are_listed_under_pending_header_when_items_are_loaded', async () => {
  const { service } = setup({ items: [milk] });

  await render(<ShoppingListScreen service={service} />);

  expect(await screen.findByText('牛奶')).toBeOnTheScreen();
  expect(screen.getByText('数量 2 · 食品')).toBeOnTheScreen();
  expect(screen.getByRole('header', { name: '待购买' })).toBeOnTheScreen();
  expect(screen.queryByText(EMPTY_LIST_MESSAGE)).toBeNull();
});

test('test_item_is_added_to_pending_list_when_form_is_submitted', async () => {
  const user = userEvent.setup();
  const { repository, service } = setup();

  await render(<ShoppingListScreen service={service} />);
  await screen.findByText(EMPTY_LIST_MESSAGE);

  await fillAndSubmit(user, { name: '牛奶', quantity: '2' });

  expect(await screen.findByText('牛奶')).toBeOnTheScreen();
  expect(screen.getByText('数量 2 · 食品')).toBeOnTheScreen();
  expect(screen.queryByText(EMPTY_LIST_MESSAGE)).toBeNull();
  expect(repository.items).toEqual([
    { id: 'new-1', name: '牛奶', quantity: 2, category: '食品' },
  ]);
});

test('test_form_is_reset_when_item_is_saved', async () => {
  const user = userEvent.setup();
  const { service } = setup();

  await render(<ShoppingListScreen service={service} />);
  await screen.findByText(EMPTY_LIST_MESSAGE);

  await fillAndSubmit(user, { name: '牛奶', quantity: '2' });

  await screen.findByText('牛奶');
  expect(screen.getByLabelText('名称')).toHaveDisplayValue('');
  expect(screen.getByLabelText('数量')).toHaveDisplayValue('1');
  expect(screen.getByRole('radio', { name: '分类 食品' })).toBeChecked();
});

test('test_chosen_category_is_saved_when_another_category_is_pressed', async () => {
  const user = userEvent.setup();
  const { service } = setup();

  await render(<ShoppingListScreen service={service} />);
  await screen.findByText(EMPTY_LIST_MESSAGE);

  await user.press(screen.getByRole('radio', { name: '分类 清洁用品' }));
  await fillAndSubmit(user, { name: '洗洁精', quantity: '1' });

  expect(await screen.findByText('洗洁精')).toBeOnTheScreen();
  expect(screen.getByText('数量 1 · 清洁用品')).toBeOnTheScreen();
});

test('test_name_error_is_shown_and_inputs_are_kept_when_name_is_blank', async () => {
  const user = userEvent.setup();
  const { service } = setup();

  await render(<ShoppingListScreen service={service} />);
  await screen.findByText(EMPTY_LIST_MESSAGE);

  await fillAndSubmit(user, { name: '   ', quantity: '2' });

  expect(await screen.findByRole('alert')).toHaveTextContent('请输入商品名称');
  expect(screen.getByLabelText('名称')).toHaveDisplayValue('   ');
  expect(screen.getByLabelText('数量')).toHaveDisplayValue('2');
  expect(screen.getByText(EMPTY_LIST_MESSAGE)).toBeOnTheScreen();
  expect(screen.queryByText('牛奶')).toBeNull();
});

test.each(['0', '-1', '1.5', 'abc'])(
  'test_quantity_error_is_shown_and_inputs_are_kept_when_quantity_is_%s',
  async (quantity) => {
    const user = userEvent.setup();
    const { service } = setup();

    await render(<ShoppingListScreen service={service} />);
    await screen.findByText(EMPTY_LIST_MESSAGE);

    await fillAndSubmit(user, { name: '牛奶', quantity });

    expect(await screen.findByRole('alert')).toHaveTextContent('数量必须是正整数');
    expect(screen.getByLabelText('名称')).toHaveDisplayValue('牛奶');
    expect(screen.getByLabelText('数量')).toHaveDisplayValue(quantity);
    expect(screen.getByText(EMPTY_LIST_MESSAGE)).toBeOnTheScreen();
  },
);

test('test_save_error_is_shown_and_last_saved_list_is_kept_when_save_fails', async () => {
  const user = userEvent.setup();
  const { service } = setup({ items: [egg], saveError: new Error('disk full') });

  await render(<ShoppingListScreen service={service} />);
  await screen.findByText('鸡蛋');

  await fillAndSubmit(user, { name: '牛奶', quantity: '2' });

  expect(await screen.findByText(SAVE_FAILED_MESSAGE)).toBeOnTheScreen();
  expect(screen.getByText('数量 12 · 食品')).toBeOnTheScreen();
  expect(screen.queryByText('牛奶')).toBeNull();
  expect(screen.getByLabelText('名称')).toHaveDisplayValue('牛奶');
  expect(screen.getByLabelText('数量')).toHaveDisplayValue('2');
});

test('test_item_is_saved_when_retry_is_pressed_after_save_failure', async () => {
  const user = userEvent.setup();
  const { repository, service } = setup({ saveError: new Error('disk full') });

  await render(<ShoppingListScreen service={service} />);
  await screen.findByText(EMPTY_LIST_MESSAGE);

  await fillAndSubmit(user, { name: '牛奶', quantity: '2' });
  await screen.findByText(SAVE_FAILED_MESSAGE);

  repository.saveError = null;
  await user.press(screen.getByRole('button', { name: RETRY_SAVE_LABEL }));

  expect(await screen.findByText('牛奶')).toBeOnTheScreen();
  expect(screen.getByText('数量 2 · 食品')).toBeOnTheScreen();
  expect(screen.queryByText(SAVE_FAILED_MESSAGE)).toBeNull();
  expect(screen.getByLabelText('名称')).toHaveDisplayValue('');
  expect(repository.items).toHaveLength(1);
});

test('test_items_are_loaded_when_retry_is_pressed_after_load_failure', async () => {
  const user = userEvent.setup();
  const { service } = setup({ items: [milk] });
  let failLoad = true;
  const flakyService: ShoppingListService = {
    ...service,
    loadItems: async () => {
      if (failLoad) {
        throw new Error('read failed');
      }
      return service.loadItems();
    },
  };

  await render(<ShoppingListScreen service={flakyService} />);

  expect(await screen.findByText(LOAD_FAILED_MESSAGE)).toBeOnTheScreen();
  expect(screen.queryByText(EMPTY_LIST_MESSAGE)).toBeNull();
  expect(screen.queryByRole('header', { name: '待购买' })).toBeNull();

  failLoad = false;
  await user.press(screen.getByRole('button', { name: RETRY_LOAD_LABEL }));

  expect(await screen.findByText('牛奶')).toBeOnTheScreen();
  expect(screen.queryByText(LOAD_FAILED_MESSAGE)).toBeNull();
});
