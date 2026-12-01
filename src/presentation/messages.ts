import { ItemValidationErrorCode } from '../domain/ItemInput';

export const VALIDATION_MESSAGES: Record<ItemValidationErrorCode, string> = {
  name_required: '请输入商品名称',
  quantity_invalid: '数量必须是正整数',
  category_invalid: '请选择分类',
};

export const EMPTY_LIST_MESSAGE = '清单还是空的，先添加一件商品吧';
export const LOADING_MESSAGE = '正在加载清单…';
export const LOAD_FAILED_MESSAGE = '读取清单失败';
export const SAVE_FAILED_MESSAGE = '保存失败，清单仍显示上次保存的内容';
export const RETRY_LABEL = '重试';
export const RETRY_LOAD_LABEL = '重试读取清单';
export const RETRY_SAVE_LABEL = '重试保存';
