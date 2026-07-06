import React, { useEffect, useState } from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { supabase } from './src/lib/supabase'

import LoginScreen from './src/screens/LoginScreen'
import CadastroScreen from './src/screens/CadastroScreen'
import TelaListaTarefas from './src/screens/TelaListaTarefas'
import TelaFormularioTarefa from './src/screens/TelaFormularioTarefa'
import TelaMapaTarefas from './src/screens/TelaMapaTarefas'
import TelaDetalheTarefa from './src/screens/TelaDetalheTarefa'

const Stack = createNativeStackNavigator()

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  if (loading) return null

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
        initialRouteName={session ? 'ListaTarefas' : 'Login'}
      >
        {session ? (
          <>
            <Stack.Screen
              name="ListaTarefas"
              component={TelaListaTarefas}
              options={{ headerShown: true, title: 'Minhas Tarefas' }}
            />
            <Stack.Screen
              name="FormularioTarefa"
              component={TelaFormularioTarefa}
              options={({ route }) => ({
                headerShown: true,
                title: route.params?.tarefa ? 'Editar Tarefa' : 'Nova Tarefa',
              })}
            />
            <Stack.Screen
              name="MapaTarefas"
              component={TelaMapaTarefas}
              options={{ headerShown: true, title: 'Mapa de Tarefas' }}
            />
            <Stack.Screen
              name="DetalheTarefa"
              component={TelaDetalheTarefa}
              options={{ headerShown: true, title: 'Detalhe da Tarefa' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Cadastro" component={CadastroScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}