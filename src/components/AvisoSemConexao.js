import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function AvisoSemConexao() {
  return (
    <View style={estilos.container}>
      <Text style={estilos.texto}>📡 Sem conexão com a internet</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    backgroundColor: '#FF3B30',
    paddingVertical: 8,
    alignItems: 'center',
  },
  texto: { color: '#fff', fontWeight: '600', fontSize: 13 },
});