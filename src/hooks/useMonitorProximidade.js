import { useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { supabase } from '../lib/supabase';

function calcularDistanciaMetros(lat1, lon1, lat2, lon2) {
  const R = 6371000; // raio da Terra em metros
  const toRad = (graus) => (graus * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

const INTERVALO_VERIFICACAO_MS = 30000; // verifica a cada 30 segundos

export function useMonitorProximidade({ ativo = true } = {}) {
  const tarefasNotificadasRef = useRef(new Set());
  const intervaloRef = useRef(null);

  useEffect(() => {
    if (!ativo) return;

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    const verificarProximidade = async () => {
      try {
        const { status } = await Location.getForegroundPermissionsAsync();
        if (status !== 'granted') return;

        const { status: statusNotificacao } =
          await Notifications.getPermissionsAsync();
        if (statusNotificacao !== 'granted') return;

        const posicaoAtual = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const { data: dadosUsuario } = await supabase.auth.getUser();
        const usuarioId = dadosUsuario?.user?.id;
        if (!usuarioId) return;

        const { data: tarefas, error } = await supabase
          .from('tarefas')
          .select('id, titulo, latitude, longitude, raio_alerta_metros, status')
          .eq('usuario_id', usuarioId)
          .neq('status', 'concluida')
          .not('latitude', 'is', null)
          .not('longitude', 'is', null);

        if (error || !tarefas) return;

        for (const tarefa of tarefas) {
          const distancia = calcularDistanciaMetros(
            posicaoAtual.coords.latitude,
            posicaoAtual.coords.longitude,
            tarefa.latitude,
            tarefa.longitude
          );

          const raio = tarefa.raio_alerta_metros || 200;
          const dentroDoRaio = distancia <= raio;
          const jaNotificada = tarefasNotificadasRef.current.has(tarefa.id);

          if (dentroDoRaio && !jaNotificada) {
            await Notifications.scheduleNotificationAsync({
              content: {
                title: '📍 Você está perto de uma tarefa!',
                body: `"${tarefa.titulo}" está a ${Math.round(distancia)}m de você.`,
              },
              trigger: null,
            });
            tarefasNotificadasRef.current.add(tarefa.id);
          }

          if (!dentroDoRaio && jaNotificada) {
            tarefasNotificadasRef.current.delete(tarefa.id);
          }
        }
      } catch (erro) {
        console.log('Erro ao verificar proximidade:', erro.message);
      }
    };

    verificarProximidade();
    intervaloRef.current = setInterval(verificarProximidade, INTERVALO_VERIFICACAO_MS);

    return () => {
      if (intervaloRef.current) clearInterval(intervaloRef.current);
    };
  }, [ativo]);
}