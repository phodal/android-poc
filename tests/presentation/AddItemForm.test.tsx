import { fireEvent, render, screen } from '@testing-library/react-native';
import { AddItemForm, AddItemFormValue, createEmptyFormValue } from '../../src/presentation/AddItemForm';

type ChangeHandler = jest.Mock<(value: AddItemFormValue) => void>;

async function renderForm(overrides: Partial<Parameters<typeof AddItemForm>[0]> = {}) {
  const onChange: ChangeHandler = jest.fn();
  const onSubmit = jest.fn();
  const props = {
    value: createEmptyFormValue(),
    errors: {},
    disabled: false,
    onChange,
    onSubmit,
    ...overrides,
  };
  await render(<AddItemForm {...props} />);
  return { onChange, onSubmit };
}

test('test_default_form_has_quantity_one_and_first_category', () => {
  expect(createEmptyFormValue()).toEqual({ name: '', quantity: '1', category: '食品' });
});

test('test_inputs_are_labelled_when_form_is_rendered', async () => {
  await renderForm();

  expect(screen.getByLabelText('名称')).toBeOnTheScreen();
  expect(screen.getByLabelText('数量')).toBeOnTheScreen();
  expect(screen.getByText('分类')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: '添加' })).toBeOnTheScreen();
});

test('test_all_categories_are_offered_when_form_is_rendered', async () => {
  await renderForm();

  expect(screen.getByRole('radio', { name: '分类 食品' })).toBeOnTheScreen();
  expect(screen.getByRole('radio', { name: '分类 清洁用品' })).toBeOnTheScreen();
  expect(screen.getByRole('radio', { name: '分类 其他' })).toBeOnTheScreen();
});

test('test_first_category_is_checked_when_no_category_is_selected_yet', async () => {
  await renderForm();

  expect(screen.getByRole('radio', { name: '分类 食品' })).toBeChecked();
  expect(screen.getByRole('radio', { name: '分类 清洁用品' })).not.toBeChecked();
});

test('test_change_is_reported_when_name_is_typed', async () => {
  const { onChange } = await renderForm();

  await fireEvent.changeText(screen.getByLabelText('名称'), '牛奶');

  expect(onChange).toHaveBeenCalledWith({ name: '牛奶', quantity: '1', category: '食品' });
});

test('test_change_is_reported_when_quantity_is_typed', async () => {
  const { onChange } = await renderForm();

  await fireEvent.changeText(screen.getByLabelText('数量'), '2');

  expect(onChange).toHaveBeenCalledWith({ name: '', quantity: '2', category: '食品' });
});

test('test_change_is_reported_when_category_is_pressed', async () => {
  const { onChange } = await renderForm({
    value: { name: '洗洁精', quantity: '1', category: '食品' },
  });

  await fireEvent.press(screen.getByRole('radio', { name: '分类 清洁用品' }));

  expect(onChange).toHaveBeenCalledWith({ name: '洗洁精', quantity: '1', category: '清洁用品' });
});

test('test_submit_is_requested_when_add_is_pressed', async () => {
  const { onSubmit } = await renderForm();

  await fireEvent.press(screen.getByRole('button', { name: '添加' }));

  expect(onSubmit).toHaveBeenCalledTimes(1);
});

test('test_name_error_is_shown_when_name_error_is_set', async () => {
  await renderForm({ errors: { name: 'name_required' } });

  expect(screen.getByRole('alert')).toHaveTextContent('请输入商品名称');
  expect(screen.queryByText('数量必须是正整数')).toBeNull();
});

test('test_quantity_error_is_shown_when_quantity_error_is_set', async () => {
  await renderForm({ errors: { quantity: 'quantity_invalid' } });

  expect(screen.getByRole('alert')).toHaveTextContent('数量必须是正整数');
  expect(screen.queryByText('请输入商品名称')).toBeNull();
});

test('test_inputs_are_disabled_when_form_is_disabled', async () => {
  await renderForm({ disabled: true });

  expect(screen.getByLabelText('名称')).toBeDisabled();
  expect(screen.getByLabelText('数量')).toBeDisabled();
  expect(screen.getByRole('button', { name: '添加' })).toBeDisabled();
  expect(screen.getByRole('radio', { name: '分类 其他' })).toBeDisabled();
});
