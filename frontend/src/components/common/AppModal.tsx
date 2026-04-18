import React from 'react';
import { Modal, View, TouchableOpacity, Text, StyleSheet, Dimensions } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface AppModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  showCloseButton?: boolean;
}

const AppModal: React.FC<AppModalProps> = ({ visible, onClose, title, children, showCloseButton = true }) => {
  const { theme } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: theme.colors.overlay }]}>
        <View style={[styles.content, { backgroundColor: theme.colors.surface }]}>
          {(title || showCloseButton) && (
            <View style={styles.header}>
              {title && <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>}
              {showCloseButton && <TouchableOpacity onPress={onClose}><Text style={{ fontSize: 22, color: theme.colors.textMuted }}>✕</Text></TouchableOpacity>}
            </View>
          )}
          {children}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  content: { width: '100%', maxWidth: 400, borderRadius: 16, padding: 20, maxHeight: '80%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 18, fontFamily: 'Inter_600SemiBold' },
});

export default AppModal;
