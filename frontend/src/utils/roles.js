/** Rollerin Türkçe adları */
export const ROLE_LABELS = {
  GUEST: 'Misafir',
  RECEPTIONIST: 'Resepsiyon',
  ADMIN: 'Yönetici',
}

/** Giriş sonrası varsayılan sayfa. (Resepsiyon ve admin panelleri Adım 6c'de eklenecek.) */
export function homePathFor(role) {
  switch (role) {
    default:
      return '/'
  }
}
