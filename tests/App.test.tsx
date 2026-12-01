import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import App from '../App';
import { EMPTY_LIST_MESSAGE } from '../src/presentation/messages';

jest.mock('react-native-safe-area-context', () => {
  return jest.requireActual('react-native-safe-area-context/jest/mock').default;
});

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('test_empty_list_hint_is_shown_when_the_app_starts_with_no_saved_items', async () => {
  await render(<App />);

  expect(screen.getByRole('header', { name: '待购买' })).toBeOnTheScreen();
  expect(await screen.findByText(EMPTY_LIST_MESSAGE)).toBeOnTheScreen();
});

test('test_saved_item_is_shown_in_pending_list_when_the_app_restarts', async () => {
  const user = userEvent.setup();
  const firstLaunch = await render(<App />);
  await screen.findByText(EMPTY_LIST_MESSAGE);

  await fireEvent.changeText(screen.getByLabelText('名称'), '牛奶');
  await fireEvent.changeText(screen.getByLabelText('数量'), '2');
  await user.press(screen.getByRole('button', { name: '添加' }));

  expect(await screen.findByText('数量 2 · 食品')).toBeOnTheScreen();
  await expect(AsyncStorage.getItem('@pocketlist/shopping-list')).resolves.toContain('"name":"牛奶"');

  await firstLaunch.unmount();
  await render(<App />);

  expect(await screen.findByText('牛奶')).toBeOnTheScreen();
  expect(screen.getByText('数量 2 · 食品')).toBeOnTheScreen();
  expect(screen.getByRole('header', { name: '待购买' })).toBeOnTheScreen();
  expect(screen.queryByText(EMPTY_LIST_MESSAGE)).toBeNull();
});
