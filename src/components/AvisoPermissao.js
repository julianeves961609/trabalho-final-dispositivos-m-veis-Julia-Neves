import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';

export default function AvisoPermissao({ titulo, mensagem, onTentarNovamente }) {
  const abrirConfiguracoes = () => {
    Linking.openSettings();
  };

  return (
    <View style={estilos.container}>
      <Text style={estilos.icone}>⚠️</Text>
      <Text style={estilos.titulo}>{titulo}</Text>
      <Text style={estilos.mensagem}>{mensagem}</Text>

      <View style={estilos.botoes}>
        {onTentarNovamente && (
          <TouchableOpacity style={estilos.botaoSecundario} onPress={onTentarNovamente}>
            <Text style={estilos.textoBotaoSecundario}>Tentar novamente</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={estilos.botaoPrimario} onPress={abrirConfiguracoes}>
          <Text style={estilos.textoBotaoPrimario}>Abrir Configurações</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  icone: { fontSize: 40, marginBottom: 12 },
  titulo: { fontSize: 18, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  mensagem: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 24 },
  botoes: { width: '100%', gap: 10 },
  botaoPrimario: {
    backgroundColor: '#007AFF',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  textoBotaoPrimario: { color: '#fff', fontWeight: '600' },
  botaoSecundario: {
    borderWidth: 1,
    borderColor: '#007AFF',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  textoBotaoSecundario: { color: '#007AFF', fontWeight: '600' },
});