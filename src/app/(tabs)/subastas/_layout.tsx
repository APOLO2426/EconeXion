import { Stack } from 'expo-router'

export default function SubastasLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="detalle" />
      <Stack.Screen name="crear" />
      <Stack.Screen name="historial" />
    </Stack>
  )
}
