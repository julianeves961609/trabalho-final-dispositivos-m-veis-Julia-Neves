import { useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';

export function useLocalizacaoUsuario() {
  const [localizacao, setLocalizacao] = useState(null);
  const [mensagemErro, setMensagemErro] = useState(null);
  const [permissaoNegada, setPermissaoNegada] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const buscarLocalizacao = useCallback(async () => {
    setCarregando(true);
    setMensagemErro(null);
    setPermissaoNegada(false);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setPermissaoNegada(true);
        setMensagemErro('Permissão de localização negada.');
        setCarregando(false);
        return;
      }

      const servicoAtivo = await Location.hasServicesEnabledAsync();
      if (!servicoAtivo) {
        setMensagemErro('O GPS está desativado. Ative a localização do dispositivo.');
        setCarregando(false);
        return;
      }

      const localizacaoAtual = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setLocalizacao({
        latitude: localizacaoAtual.coords.latitude,
        longitude: localizacaoAtual.coords.longitude,
      });
    } catch (erro) {
      setMensagemErro('Não foi possível obter a localização. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    buscarLocalizacao();
  }, [buscarLocalizacao]);

  return {
    localizacao,
    mensagemErro,
    permissaoNegada,
    carregando,
    tentarNovamente: buscarLocalizacao,
  };
}