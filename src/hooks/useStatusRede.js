import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

export function useStatusRede() {
  const [conectado, setConectado] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((estado) => {
      setConectado(estado.isConnected && estado.isInternetReachable !== false);
    });

    return () => unsubscribe();
  }, []);

  return conectado;
}