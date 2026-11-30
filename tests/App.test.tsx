import { render, screen } from '@testing-library/react-native';
import App from '../App';

jest.mock('react-native-safe-area-context', () => {
  return jest.requireActual('react-native-safe-area-context/jest/mock').default;
});

test('test_empty_state_is_shown_when_the_list_has_no_items', async () => {
  await render(<App />);

  expect(screen.getByText('还没有商品')).toBeOnTheScreen();
});
