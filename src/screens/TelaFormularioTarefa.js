import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Circle } from 'react-native-maps';
import { supabase } from '../lib/supabase';
import { useLocalizacaoUsuario } from '../hooks/useLocalizacaoUsuario';

const PRIORIDADES = ['baixa', 'media', 'alta'];
const RAIOS_DISPONIVEIS = [100, 200, 500, 1000];

export default function TelaFormularioTarefa({ route, navigation }) {
  const tarefaEditando = route.params?.tarefa;
  const [titulo, setTitulo] = useState(tarefaEditando?.titulo || '');
  const [descricao, setDescricao] = useState(tarefaEditando?.descricao || '');
  const [prioridade, setPrioridade] = useState(tarefaEditando?.prioridade || 'media');
  const [raioAlerta, setRaioAlerta] = useState(tarefaEditando?.raio_alerta_metros || 200);
  const [carregando, setCarregando] = useState(false);

  const { localizacao, carregando: carregandoLocalizacao } = useLocalizacaoUsuario();

  const [pin, setPin] = useState(
    tarefaEditando?.latitude && tarefaEditando?.longitude
      ? { latitude: tarefaEditando.latitude, longitude: tarefaEditando.longitude }
      : null
  );

  useEffect(() => {
    if (!pin && localizacao) {
      setPin(localizacao);
    }
  }, [localizacao]);

  const salvar = async () => {
    if (!titulo.trim()) {
      Alert.alert('Atenção', 'O título é obrigatório.');
      return;
    }

    setCarregando(true);

    try {
      const { data: dadosUsuario, error: erroUsuario } = await supabase.auth.getUser();

      if (erroUsuario) {
        Alert.alert('Erro de autenticação', 'Faça login novamente.');
        setCarregando(false);
        return;
      }

      const camposLocalizacao = pin
        ? { latitude: pin.latitude, longitude: pin.longitude, raio_alerta_metros: raioAlerta }
        : {};

      let error;
      if (tarefaEditando) {
        ({ error } = await supabase
          .from('tarefas')
          .update({
            titulo,
            descricao,
            prioridade,
            ...camposLocalizacao,
            atualizado_em: new Date(),
          })
          .eq('id', tarefaEditando.id));
      } else {
        ({ error } = await supabase.from('tarefas').insert({
          titulo,
          descricao,
          prioridade,
          usuario_id: dadosUsuario.user.id,
          ...camposLocalizacao,
        }));
      }

      if (error) {
        Alert.alert('Erro ao salvar', error.message);
      } else {
        navigation.goBack();
      }
    } catch (erroInesperado) {
      Alert.alert(
        'Erro de conexão',
        'Não foi possível salvar a tarefa. Verifique sua internet e tente novamente.'
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <View style={estilos.container}>
      <Text style={estilos.rotulo}>Título</Text>
      <TextInput style={estilos.input} value={titulo} onChangeText={setTitulo} />

      <Text style={estilos.rotulo}>Descrição</Text>
      <TextInput
        style={[estilos.input, { height: 80 }]}
        value={descricao}
        onChangeText={setDescricao}
        multiline
      />

      <Text style={estilos.rotulo}>Prioridade</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {PRIORIDADES.map((p) => (
          <TouchableOpacity
            key={p}
            style={[
              estilos.chipPrioridade,
              prioridade === p && estilos.chipPrioridadeSelecionado,
            ]}
            onPress={() => setPrioridade(p)}
          >
            <Text>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={estilos.rotulo}>Localização</Text>
      <Text style={estilos.dicaMapa}>Arraste o pin para escolher o local da tarefa</Text>

      {carregandoLocalizacao && !pin ? (
        <View style={estilos.mapaCarregando}>
          <Text>Obtendo localização...</Text>
        </View>
      ) : pin ? (
        <MapView
          provider={PROVIDER_GOOGLE}
          style={estilos.mapa}
          initialRegion={{
            latitude: pin.latitude,
            longitude: pin.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
        >
          <Marker
            coordinate={pin}
            draggable
            onDragEnd={(e) => setPin(e.nativeEvent.coordinate)}
          />
          <Circle
            center={pin}
            radius={raioAlerta}
            strokeColor="rgba(0,122,255,0.5)"
            fillColor="rgba(0,122,255,0.15)"
          />
        </MapView>
      ) : (
        <View style={estilos.mapaCarregando}>
          <Text>Não foi possível obter a localização.</Text>
        </View>
      )}

      <Text style={estilos.rotulo}>Raio de alerta</Text>
      <Text style={estilos.dicaMapa}>
        Você será notificado ao chegar a {raioAlerta}m deste local
      </Text>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {RAIOS_DISPONIVEIS.map((r) => (
          <TouchableOpacity
            key={r}
            style={[
              estilos.chipPrioridade,
              raioAlerta === r && estilos.chipPrioridadeSelecionado,
            ]}
            onPress={() => setRaioAlerta(r)}
          >
            <Text>{r < 1000 ? `${r}m` : `${r / 1000}km`}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={estilos.botaoSalvar}
        onPress={salvar}
        disabled={carregando}
      >
        <Text style={{ color: '#fff' }}>
          {carregando ? 'Salvando...' : 'Salvar'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  rotulo: { fontWeight: '600', marginTop: 12, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
  },
  chipPrioridade: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  chipPrioridadeSelecionado: { backgroundColor: '#cde6ff', borderColor: '#007AFF' },
  dicaMapa: { color: '#666', fontSize: 12, marginBottom: 8 },
  mapa: {
    height: 220,
    borderRadius: 8,
    overflow: 'hidden',
  },
  mapaCarregando: {
    height: 220,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  botaoSalvar: {
    backgroundColor: '#007AFF',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
});