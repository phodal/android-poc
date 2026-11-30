import { render, screen } from '@testing-library/react-native';
import App from '../App';

jest.mock('react-native-safe-area-context', () => {
  return jest.requireActual('react-native-safe-area-context/jest/mock').default;
});

test('test_hello_world_is_shown_when_the_app_starts', async () => {
  await render(<App />);

  expect(screen.getByRole('header', { name: 'Hello World' })).toBeOnTheScreen();
});
