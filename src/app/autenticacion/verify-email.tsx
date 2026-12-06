import { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { MailCheck } from 'lucide-react-native'
import { AuthButton } from '@/modules/autenticacion/_components/AuthButton'
import { useResendVerification } from '@/modules/autenticacion/hooks/useResendVerification'

export default function VerifyEmailScreen() {
  const { email } = useLocalSearchParams<{ email: string }>()
  const resend = useResendVerification()
  const [sent, setSent] = useState(false)

  const handleResend = async () => {
    if (!email) return
    try {
      await resend.mutateAsync(email)
      setSent(true)
    } catch {
      // silencioso para no revelar si el email existe
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.iconWrapper}>
        <MailCheck size={64} color="#55d23c" />
      </View>

      <Text style={styles.title}>Verifica tu correo</Text>

      <Text style={styles.body}>
        Enviamos un enlace de verificación a{'\n'}
        <Text style={styles.email}>{email}</Text>
        {'\n\n'}
        Revisa tu bandeja de entrada y sigue el enlace para activar tu cuenta.
      </Text>

      {sent ? (
        <Text style={styles.sentText}>✓ Correo reenviado</Text>
      ) : (
        <AuthButton
          label="Reenviar correo"
          variant="ghost"
          loading={resend.isPending}
          onPress={handleResend}
          style={styles.btn}
        />
      )}

      <TouchableOpacity onPress={() => router.replace('/autenticacion/login')} style={styles.backBtn}>
        <Text style={styles.backText}>Volver al inicio de sesión</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#003246',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  iconWrapper: {
    backgroundColor: 'rgba(85,210,60,0.12)',
    borderRadius: 50,
    padding: 24,
    marginBottom: 8,
  },
  title: { fontSize: 26, fontWeight: '800', color: '#fff', textAlign: 'center' },
  body: { fontSize: 15, color: '#94c9d8', textAlign: 'center', lineHeight: 24 },
  email: { color: '#55d23c', fontWeight: '700' },
  sentText: { fontSize: 14, color: '#55d23c', fontWeight: '600' },
  btn: { alignSelf: 'stretch' },
  backBtn: { marginTop: 8 },
  backText: { fontSize: 14, color: '#0078aa', fontWeight: '600' },
})
