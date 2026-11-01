import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { getCurrency } from '@/lib/currencies';
import { colors } from '@/lib/theme';

type Props = {
  visible: boolean;
  currency: string;
  /** Pre-filled amount, e.g. the price of the last drink. */
  initialCost: number | null;
  onSubmit: (cost: number | null) => void;
  onCancel: () => void;
};

export function CostModal({ visible, currency, initialCost, onSubmit, onCancel }: Props) {
  const [text, setText] = useState('');
  const c = getCurrency(currency);

  useEffect(() => {
    if (visible) setText(initialCost != null ? String(initialCost) : '');
  }, [visible, initialCost]);

  const parsed = parseFloat(text.replace(',', '.'));
  const valid = !Number.isNaN(parsed) && parsed >= 0;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View style={styles.card}>
          <Text style={styles.title}>How much was it?</Text>
          <View style={styles.inputRow}>
            <Text style={styles.symbol}>{c.symbol.trim()}</Text>
            <TextInput
              style={styles.input}
              value={text}
              onChangeText={setText}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={colors.muted}
              autoFocus
              selectTextOnFocus
              onSubmitEditing={() => valid && onSubmit(parsed)}
            />
          </View>
          <View style={styles.buttons}>
            <Pressable style={[styles.btn, styles.secondary]} onPress={() => onSubmit(null)}>
              <Text style={styles.secondaryText}>No cost</Text>
            </Pressable>
            <Pressable
              style={[styles.btn, styles.primary, !valid && styles.disabled]}
              disabled={!valid}
              onPress={() => onSubmit(parsed)}>
              <Text style={styles.primaryText}>Add drink</Text>
            </Pressable>
          </View>
          <Pressable onPress={onCancel} hitSlop={10}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 24,
    gap: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { color: colors.text, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    borderRadius: 14,
    paddingHorizontal: 16,
  },
  symbol: { color: colors.accent, fontSize: 28, fontWeight: '700', marginRight: 8 },
  input: { flex: 1, color: colors.text, fontSize: 32, fontWeight: '600', paddingVertical: 14 },
  buttons: { flexDirection: 'row', gap: 12 },
  btn: { flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  primary: { backgroundColor: colors.accent },
  primaryText: { color: '#1A1100', fontWeight: '700', fontSize: 16 },
  secondary: { backgroundColor: colors.border },
  secondaryText: { color: colors.text, fontWeight: '600', fontSize: 16 },
  disabled: { opacity: 0.4 },
  cancel: { color: colors.muted, textAlign: 'center', fontSize: 15 },
});
