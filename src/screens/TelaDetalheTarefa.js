import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { supabase } from '../lib/supabase';

export default function TelaDetalheTarefa({ route }) {
  const { tarefaId } = route.params;
  const [tarefa, setTarefa] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const buscarTarefa = async () => {
      const { data, error } = await supabase
        .from('tarefas')
        .select('*')
        .eq('id', tarefaId)
        .single();

      if (!error) setTarefa(data);
      setCarregando(false);
    };

    buscarTarefa();
  }, [tarefaId]);

  if (carregando) {
    return (
      <View style={estilos.centro}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!tarefa) {
    return (
      <View style={estilos.centro}>
        <Text>Tarefa não encontrada.</Text>
      </View>
    );
  }

  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>{tarefa.titulo}</Text>
      {tarefa.descricao ? <Text style={estilos.descricao}>{tarefa.descricao}</Text> : null}

      <View style={estilos.linhaInfo}>
        <Text style={estilos.rotulo}>Status: </Text>
        <Text>{tarefa.status}</Text>
      </View>
      <View style={estilos.linhaInfo}>
        <Text style={estilos.rotulo}>Prioridade: </Text>
        <Text>{tarefa.prioridade}</Text>
      </View>
      {tarefa.data_limite ? (
        <View style={estilos.linhaInfo}>
          <Text style={estilos.rotulo}>Data limite: </Text>
          <Text>{tarefa.data_limite}</Text>
        </View>
      ) : null}

      <MapView
        provider={PROVIDER_GOOGLE}
        style={estilos.mapa}
        initialRegion={{
          latitude: tarefa.latitude,
          longitude: tarefa.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }}
      >
        <Marker
          coordinate={{ latitude: tarefa.latitude, longitude: tarefa.longitude }}
          title={tarefa.titulo}
        />
      </MapView>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  titulo: { fontSize: 20, fontWeight: 'bold', margin: 12 },
  descricao: { fontSize: 14, color: '#444', marginHorizontal: 12, marginBottom: 8 },
  linhaInfo: { flexDirection: 'row', marginHorizontal: 12, marginBottom: 4 },
  rotulo: { fontWeight: '600' },
  mapa: { flex: 1 },
});