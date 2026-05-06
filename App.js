import React from 'react';
import { StyleSheet, Text, View } from 'expo';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>⚡ SysStats Widget</Text>
      <Text style={styles.sub}>Add the widget to your home screen.</Text>
      <Text style={styles.hint}>
        Long-press an empty area on your launcher → Widgets → SysStats → tap to refresh.
      </Text>
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#12122a',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  title: {
    color: '#a0a0ff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  sub: {
    color: '#ffffff',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  hint: {
    color: '#555577',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
});
