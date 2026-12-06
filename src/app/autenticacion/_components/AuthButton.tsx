import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  type TouchableOpacityProps,
} from 'react-native'

interface AuthButtonProps extends TouchableOpacityProps {
  label: string
  loading?: boolean
  variant?: 'primary' | 'ghost'
}

export function AuthButton({
  label,
  loading = false,
  variant = 'primary',
  style,
  ...props
}: AuthButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.base, variant === 'ghost' ? styles.ghost : styles.primary, style]}
      disabled={loading || props.disabled}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'ghost' ? '#0078aa' : '#fff'} />
      ) : (
        <Text style={[styles.label, variant === 'ghost' && styles.labelGhost]}>{label}</Text>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  base: {
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  primary: { backgroundColor: '#55d23c' },
  ghost: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: '#0078aa' },
  label: { fontSize: 15, fontWeight: '700', color: '#fff', letterSpacing: 0.3 },
  labelGhost: { color: '#0078aa' },
})
