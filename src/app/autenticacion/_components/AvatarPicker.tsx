import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native'
import { Camera } from 'lucide-react-native'

interface AvatarPickerProps {
  uri?: string | null
  initials: string
  onPress: () => void
  size?: number
}

export function AvatarPicker({ uri, initials, onPress, size = 90 }: AvatarPickerProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.wrapper}>
      <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
        {uri ? (
          <Image source={{ uri }} style={[styles.image, { borderRadius: size / 2 }]} />
        ) : (
          <Text style={[styles.initials, { fontSize: size * 0.33 }]}>{initials}</Text>
        )}
      </View>
      <View style={styles.badge}>
        <Camera size={12} color="#fff" />
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  wrapper: { alignSelf: 'center', position: 'relative' },
  circle: {
    backgroundColor: '#0078aa',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
  initials: { color: '#fff', fontWeight: '700' },
  badge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#55d23c',
    borderRadius: 10,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
})
