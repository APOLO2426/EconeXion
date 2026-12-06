import { useState } from 'react'
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  type TextInputProps,
} from 'react-native'
import { Eye, EyeOff } from 'lucide-react-native'

interface AuthInputProps extends TextInputProps {
  label: string
  error?: string
  isPassword?: boolean
}

export function AuthInput({ label, error, isPassword = false, ...props }: AuthInputProps) {
  const [focused, setFocused] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputRow,
          focused && styles.inputRowFocused,
          !!error && styles.inputRowError,
        ]}
      >
        <TextInput
          style={styles.input}
          placeholderTextColor="#94a3b8"
          secureTextEntry={isPassword && !showPassword}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoCapitalize="none"
          {...props}
        />
        {isPassword && (
          <TouchableOpacity onPress={() => setShowPassword((v) => !v)} style={styles.eyeBtn}>
            {showPassword ? (
              <EyeOff size={18} color="#64748b" />
            ) : (
              <Eye size={18} color="#64748b" />
            )}
          </TouchableOpacity>
        )}
      </View>
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: '#003246' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#d1d5db',
    borderRadius: 10,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 14,
    height: 48,
  },
  inputRowFocused: { borderColor: '#0078aa' },
  inputRowError: { borderColor: '#ef4444' },
  input: { flex: 1, fontSize: 15, color: '#003246' },
  eyeBtn: { padding: 4 },
  errorText: { fontSize: 12, color: '#ef4444' },
})
