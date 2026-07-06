import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { supabase } from '../lib/supabase';
import { useMonitorProximidade } from '../hooks/useMonitorProximidade';
import { useStatusRede } from '../hooks/useStatusRede';
import AvisoSemConexao from '../components/AvisoSemConexao';
import { CORES, CORES_PRIORIDADE } from '../theme/cores';

export default function TelaListaTarefas({ navigation }) {
  const [tarefas, setTarefas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState(null);
  const conectado = useStatusRede();

  useMonitorProximidade({ ativo: true });

  useEffect(() => {
    (async () => {
      const { status } = await Notifications.getPermissionsAsync();
      if (status !== 'granted') {
        await Notifications.requestPermissionsAsync();
      }
    })();
  }, []);

  const sair = async () => {
    Alert.alert('Sair', 'Tem certeza que deseja sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          await supabase.auth.signOut();
        },
      },
    ]);
  };

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={sair} style={estilos.botaoSair}>
          <Ionicons name="log-out-outline" size={22} color={CORES.perigo} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const buscarTarefas = async () => {
    if (!conectado) {
      setErro('Sem conexão com a internet. Verifique sua rede.');
      setCarregando(false);
      setAtualizando(false);
      return;
    }

    setErro(null);
    const { data, error } = await supabase
      .from('tarefas')
      .select('*')
      .order('criado_em', { ascending: false });

    if (error) {
      setErro('Erro ao carregar tarefas: ' + error.message);
    } else {
      setTarefas(data);
    }
    setCarregando(false);
    setAtualizando(false);
  };

  useEffect(() => {
    buscarTarefas();
  }, [conectado]);

  const aoAtualizar = useCallback(() => {
    setAtualizando(true);
    buscarTarefas();
  }, [conectado]);

  const alternarConcluida = async (tarefa) => {
    const novoStatus = tarefa.status === 'concluida' ? 'pendente' : 'concluida';
    const { error } = await supabase
      .from('tarefas')
      .update({ status: novoStatus, atualizado_em: new Date() })
      .eq('id', tarefa.id);

    if (!error) {
      setTarefas((anteriores) =>
        anteriores.map((t) =>
          t.id === tarefa.id ? { ...t, status: novoStatus } : t
        )
      );
    } else {
      Alert.alert('Erro', 'Não foi possível atualizar a tarefa.');
    }
  };

  const excluirTarefa = (id) => {
    Alert.alert('Excluir tarefa', 'Tem certeza que deseja excluir esta tarefa?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('tarefas').delete().eq('id', id);
          if (!error) {
            setTarefas((anteriores) => anteriores.filter((t) => t.id !== id));
          } else {
            Alert.alert('Erro', 'Não foi possível excluir a tarefa.');
          }
        },
      },
    ]);
  };

  if (carregando) {
    return (
      <View style={estilos.centro}>
        <ActivityIndicator size="large" color={CORES.primaria} />
      </View>
    );
  }

  if (erro) {
    return (
      <View style={estilos.centro}>
        <Ionicons name="cloud-offline-outline" size={48} color={CORES.perigo} />
        <Text style={estilos.textoErro}>{erro}</Text>
        <TouchableOpacity onPress={buscarTarefas} style={estilos.botaoTentarNovamente}>
          <Text style={estilos.textoBotaoTentarNovamente}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={estilos.container}>
      {!conectado && <AvisoSemConexao />}

      <TouchableOpacity
        style={estilos.botaoMapa}
        onPress={() => navigation.navigate('MapaTarefas')}
      >
        
        <Text style={estilos.textoBotaoMapa}>Ver tarefas no mapa</Text>
      </TouchableOpacity>

      <FlatList
        data={tarefas}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={atualizando} onRefresh={aoAtualizar} />
        }
        ListEmptyComponent={
          <View style={estilos.vazioContainer}>
            <Ionicons name="checkmark-done-circle-outline" size={48} color={CORES.textoSecundario} />
            <Text style={estilos.vazio}>Nenhuma tarefa ainda.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={estilos.itemTarefa}>
            <TouchableOpacity onPress={() => alternarConcluida(item)}>
              <Ionicons
                name={item.status === 'concluida' ? 'checkmark-circle' : 'ellipse-outline'}
                size={24}
                color={item.status === 'concluida' ? CORES.sucesso : CORES.textoSecundario}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => navigation.navigate('FormularioTarefa', { tarefa: item })}
            >
              <View style={estilos.linhaTitulo}>
                <Text
                  style={[
                    estilos.titulo,
                    item.status === 'concluida' && estilos.concluida,
                  ]}
                >
                  {item.titulo}
                </Text>
                {item.latitude && item.longitude && (
                  <Ionicons name="location" size={14} color={CORES.primaria} />
                )}
              </View>
              <View
                style={[
                  estilos.badgePrioridade,
                  { backgroundColor: CORES_PRIORIDADE[item.prioridade] + '22' },
                ]}
              >
                <Text
                  style={[
                    estilos.textoPrioridade,
                    { color: CORES_PRIORIDADE[item.prioridade] },
                  ]}
                >
                  {item.prioridade}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => excluirTarefa(item.id)}>
              <Ionicons name="trash-outline" size={20} color={CORES.perigo} />
            </TouchableOpacity>
          </View>
        )}
      />
      <TouchableOpacity
        style={estilos.botaoAdicionar}
        onPress={() => navigation.navigate('FormularioTarefa')}
      >
        <Ionicons name="add" size={20} color={CORES.branco} />
        <Text style={estilos.textoBotaoAdicionar}>Nova Tarefa</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: CORES.fundo },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  textoErro: { color: CORES.perigo, textAlign: 'center', marginTop: 12, marginBottom: 8 },
  botaoTentarNovamente: { marginTop: 8 },
  textoBotaoTentarNovamente: { color: CORES.primaria, fontWeight: '600' },
  botaoMapa: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: CORES.primariaClara,
    borderWidth: 1,
    borderColor: CORES.primaria,
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  textoBotaoMapa: { color: CORES.primaria, fontWeight: '600' },
  botaoSair: {
    marginRight: 12,
    padding: 4,
  },
  itemTarefa: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CORES.branco,
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  linhaTitulo: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  titulo: { fontSize: 16, color: CORES.textoPrincipal, fontWeight: '500' },
  concluida: { textDecorationLine: 'line-through', color: CORES.textoSecundario },
  badgePrioridade: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  textoPrioridade: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  vazioContainer: { alignItems: 'center', marginTop: 60, gap: 8 },
  vazio: { color: CORES.textoSecundario },
  botaoAdicionar: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: CORES.primaria,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  textoBotaoAdicionar: { color: CORES.branco, fontSize: 16, fontWeight: '600' },
});