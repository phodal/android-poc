import { Category } from '../../src/domain/Item';
import { ItemInput, parseQuantity, validateItemInput } from '../../src/domain/ItemInput';

const validInput: ItemInput = { name: '牛奶', quantity: '2', category: '食品' };

test('test_valid_result_is_returned_when_name_and_quantity_are_valid', () => {
  expect(validateItemInput(validInput)).toEqual({
    valid: true,
    name: '牛奶',
    quantity: 2,
    category: '食品',
  });
});

test('test_name_is_trimmed_when_name_has_surrounding_spaces', () => {
  expect(validateItemInput({ ...validInput, name: '  牛奶 \n' })).toEqual({
    valid: true,
    name: '牛奶',
    quantity: 2,
    category: '食品',
  });
});

test.each(['', '   ', '\t\n'])('test_name_error_is_returned_when_name_is_blank (%j)', (name) => {
  expect(validateItemInput({ ...validInput, name })).toEqual({
    valid: false,
    errors: { name: 'name_required' },
  });
});

test.each(['', '0', '-1', '1.5', 'abc', '１', '1e2', '99999999999999999999'])(
  'test_quantity_error_is_returned_when_quantity_is_not_a_positive_integer (%j)',
  (quantity) => {
    expect(validateItemInput({ ...validInput, quantity })).toEqual({
      valid: false,
      errors: { quantity: 'quantity_invalid' },
    });
  },
);

test('test_quantity_is_parsed_when_quantity_has_surrounding_spaces', () => {
  expect(validateItemInput({ ...validInput, quantity: ' 2 ' })).toEqual({
    valid: true,
    name: '牛奶',
    quantity: 2,
    category: '食品',
  });
});

test('test_all_errors_are_returned_when_name_and_quantity_are_invalid', () => {
  expect(validateItemInput({ ...validInput, name: ' ', quantity: '0' })).toEqual({
    valid: false,
    errors: { name: 'name_required', quantity: 'quantity_invalid' },
  });
});

test('test_category_error_is_returned_when_category_is_not_a_known_category', () => {
  expect(validateItemInput({ ...validInput, category: '饮料' as Category })).toEqual({
    valid: false,
    errors: { category: 'category_invalid' },
  });
});

test('test_number_is_returned_when_parsed_quantity_is_a_positive_integer', () => {
  expect(parseQuantity('3')).toBe(3);
  expect(parseQuantity(' 2 ')).toBe(2);
  expect(parseQuantity('007')).toBe(7);
});

test('test_null_is_returned_when_parsed_quantity_is_not_a_positive_integer', () => {
  expect(parseQuantity('')).toBeNull();
  expect(parseQuantity('0')).toBeNull();
  expect(parseQuantity('-2')).toBeNull();
  expect(parseQuantity('1.5')).toBeNull();
});
