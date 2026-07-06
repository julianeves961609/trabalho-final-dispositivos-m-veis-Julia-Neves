import React, { useRef, useState, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useFocusEffect } from '@react-navigation/native';
import { useLocalizacaoUsuario } from '../hooks/useLocalizacaoUsuario';
import { supabase } from '../lib/supabase';

export default function TelaMapaTarefas({ navigation }) {
  const { localizacao, mensagemErro, carregando } = useLocalizacaoUsuario();
  const [tarefas, setTarefas] = useState([]);
  const mapaRef = useRef(null);

  const buscarTarefas = async () => {
    const { data: dadosUsuario } = await supabase.auth.getUser();
    const usuarioId = dadosUsuario?.user?.id;

    const { data, error } = await supabase
      .from('tarefas')
      .select('id, titulo, latitude, longitude')
      .eq('usuario_id', usuarioId)
      .not('latitude', 'is', null)
      .not('longitude', 'is', null);

    if (!error) setTarefas(data);
  };

  useFocusEffect(
    useCallback(() => {
      buscarTarefas();
    }, [])
  );

  const centralizarNoUsuario = () => {
    if (localizacao && mapaRef.current) {
      mapaRef.current.animateToRegion(
        {
          latitude: localizacao.latitude,
          longitude: localizacao.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        500
      );
    }
  };

  if (carregando) {
    return (
      <View style={estilos.centro}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (mensagemErro) {
    return (
      <View style={estilos.centro}>
        <Text>{mensagemErro}</Text>
      </View>
    );
  }

  return (
    <View style={estilos.container}>
      <MapView
        ref={mapaRef}
        provider={PROVIDER_GOOGLE}
        style={estilos.mapa}
        initialRegion={{
          latitude: localizacao?.latitude ?? -23.5505,
          longitude: localizacao?.longitude ?? -46.6333,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {tarefas.map((tarefa) => (
          <Marker
            key={tarefa.id}
            coordinate={{ latitude: tarefa.latitude, longitude: tarefa.longitude }}
            title={tarefa.titulo}
            onPress={() => navigation.navigate('DetalheTarefa', { tarefaId: tarefa.id })}
          />
        ))}
      </MapView>

      <TouchableOpacity style={estilos.botaoCentralizar} onPress={centralizarNoUsuario}>
        <Text style={estilos.textoBotaoCentralizar}>📍</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1 },
  mapa: { flex: 1 },
  centro: { flex: 1, jaustifyContent: 'center', alignItems: 'center' },
  botaoCentralizar: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 30,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  textoBotaoCentralizar: { fontSize: 22 },
});