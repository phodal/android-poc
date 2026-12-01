import { useCallback, useEffect, useRef, useState } from 'react';
import { Item } from '../domain/Item';
import { ItemInput, ItemValidationErrors } from '../domain/ItemInput';
import { ShoppingListService } from '../application/ShoppingListService';

export type LoadStatus = 'loading' | 'ready' | 'failed';

export type SubmitOutcome =
  | { type: 'saved' }
  | { type: 'invalid'; errors: ItemValidationErrors }
  | { type: 'failed' };

export function useShoppingList(service: ShoppingListService) {
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [items, setItems] = useState<Item[]>([]);
  const [saveFailed, setSaveFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    let cancelled = false;

    service.loadItems().then(
      (loaded) => {
        if (!cancelled) {
          setItems(loaded);
          setStatus('ready');
        }
      },
      () => {
        if (!cancelled) {
          setStatus('failed');
        }
      },
    );

    return () => {
      cancelled = true;
      mounted.current = false;
    };
  }, [service]);

  const reload = useCallback(async () => {
    setStatus('loading');
    try {
      const loaded = await service.loadItems();
      if (!mounted.current) {
        return;
      }
      setItems(loaded);
      setStatus('ready');
    } catch {
      if (!mounted.current) {
        return;
      }
      setStatus('failed');
    }
  }, [service]);

  const submit = useCallback(
    async (input: ItemInput): Promise<SubmitOutcome> => {
      setSaving(true);
      try {
        const result = await service.addItem(input);
        if (!result.ok) {
          return { type: 'invalid', errors: result.errors };
        }
        if (mounted.current) {
          setItems(result.items);
          setSaveFailed(false);
        }
        return { type: 'saved' };
      } catch {
        if (mounted.current) {
          setSaveFailed(true);
        }
        return { type: 'failed' };
      } finally {
        if (mounted.current) {
          setSaving(false);
        }
      }
    },
    [service],
  );

  return { status, items, saveFailed, saving, reload, submit };
}
