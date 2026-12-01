import { StyleSheet, Text, View } from 'react-native';
import { Item } from '../domain/Item';
import { EMPTY_LIST_MESSAGE } from './messages';

export function PendingList({ items }: { items: readonly Item[] }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.title}>
        待购买
      </Text>
      {items.length === 0 ? (
        <Text style={styles.empty}>{EMPTY_LIST_MESSAGE}</Text>
      ) : (
        items.map((item) => (
          <View key={item.id} style={styles.row}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>
              数量 {item.quantity} · {item.category}
            </Text>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#172b21',
  },
  empty: {
    fontSize: 14,
    color: '#4a5a50',
  },
  row: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#172b21',
  },
  meta: {
    fontSize: 14,
    color: '#4a5a50',
  },
});
