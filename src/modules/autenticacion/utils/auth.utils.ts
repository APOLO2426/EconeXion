export function isEmailVerificationError(error: unknown): boolean {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = (error as { message: string }).message.toLowerCase()
    return msg.includes('email not confirmed') || msg.includes('email_not_confirmed')
  }
  return false
}

export function isInvalidCredentialsError(error: unknown): boolean {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = (error as { message: string }).message.toLowerCase()
    return msg.includes('invalid login credentials') || msg.includes('invalid_credentials')
  }
  return false
}

export function getInitials(nombre: string, apellido: string): string {
  return `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase()
}
