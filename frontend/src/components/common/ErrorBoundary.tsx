import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AppButton from './AppButton';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.icon}>⚠️</Text>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.message}>{this.state.error?.message || 'An unexpected error occurred'}</Text>
          <AppButton title="Try Again" onPress={this.handleRetry} variant="primary" />
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: '#F8F9FA' },
  icon: { fontSize: 48, marginBottom: 16 },
  title: { fontSize: 20, fontFamily: 'Inter_600SemiBold', color: '#212529', marginBottom: 8 },
  message: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#6C757D', textAlign: 'center', marginBottom: 24 },
});

export default ErrorBoundary;
