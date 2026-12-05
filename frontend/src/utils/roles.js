/** Rollerin Türkçe adları */
export const ROLE_LABELS = {
  GUEST: 'Misafir',
  RECEPTIONIST: 'Resepsiyon',
  ADMIN: 'Yönetici',
}

/** Giriş sonrası varsayılan sayfa: personel kendi paneline, misafir ana sayfaya */
export function homePathFor(role) {
  switch (role) {
    case 'ADMIN':
      return '/yonetim'
    case 'RECEPTIONIST':
      return '/resepsiyon'
    default:
      return '/'
  }
}

export const isStaff = (user) => user?.role === 'RECEPTIONIST' || user?.role === 'ADMIN'
