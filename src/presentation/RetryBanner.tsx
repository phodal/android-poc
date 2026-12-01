import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RETRY_LABEL } from './messages';

interface RetryBannerProps {
  message: string;
  retryLabel: string;
  onRetry: () => void;
}

export function RetryBanner({ message, retryLabel, onRetry }: RetryBannerProps) {
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.banner}>
      <Text style={styles.message}>{message}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={retryLabel}
        onPress={onRetry}
        style={styles.retry}>
        <Text style={styles.retryText}>{RETRY_LABEL}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#fdecea',
  },
  message: {
    flex: 1,
    fontSize: 14,
    color: '#b3261e',
  },
  retry: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#ffffff',
  },
  retryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#b3261e',
  },
});
