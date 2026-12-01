import { Item } from '../domain/Item';

/** Interface to the storage capability; implemented by src/infrastructure. */
export interface ShoppingListRepository {
  load(): Promise<Item[]>;
  save(items: readonly Item[]): Promise<void>;
}
