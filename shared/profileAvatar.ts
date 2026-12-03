export const PROFILE_AVATAR_MAX_BYTES = 4_000_000
export const PROFILE_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function isProfileAvatarType(value: string | undefined) {
  return value !== undefined && PROFILE_AVATAR_TYPES.includes(value)
}
