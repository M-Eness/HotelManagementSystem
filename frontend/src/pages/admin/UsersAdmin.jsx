import { useCallback, useState } from 'react'
import * as api from '../../api/adminApi'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import Alert from '../../components/Alert'
import FormField, { Field } from '../../components/FormField'
import Modal from '../../components/Modal'
import Spinner from '../../components/Spinner'
import { useAuth } from '../../context/AuthContext'
import useAsyncList from '../../hooks/useAsyncList'
import { ROLE_LABELS } from '../../utils/roles'

const ROLE_TONES = { ADMIN: 'danger', RECEPTIONIST: 'info', GUEST: 'neutral' }

/** Kullanıcı yönetimi: personel hesabı açma, rol değiştirme, şifre sıfırlama, silme. */
export default function UsersAdmin({ notify }) {
  const { user: me } = useAuth()
  const [roleFilter, setRoleFilter] = useState('')
  const [query, setQuery] = useState('')
  const loader = useCallback(() => api.listUsers(roleFilter || undefined), [roleFilter])
  const { items, error, loading, reload } = useAsyncList(loader)
  const [editing, setEditing] = useState(null)

  const handleDelete = async (u) => {
    if (!window.confirm(`${u.fullName} (${u.email}) silinsin mi?`)) return
    try {
      await api.deleteUser(u.id)
      notify('success', `${u.fullName} silindi.`)
      reload()
    } catch (err) {
      notify('error', getErrorMessage(err))   // 409: rezervasyon geçmişi var
    }
  }

  const q = query.trim().toLocaleLowerCase('tr')
  const filtered = q
    ? items.filter((u) => [u.fullName, u.email, u.phone].some((v) => v?.toLocaleLowerCase('tr').includes(q)))
    : items

  return (
    <>
      <div className="toolbar">
        <div className="field">
          <label htmlFor="user-role-filter">Rol</label>
          <select id="user-role-filter" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">Tümü</option>
            {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className="field grow">
          <label htmlFor="user-q">Ara</label>
          <input id="user-q" type="search" placeholder="Ad, e-posta veya telefon" value={query}
                 onChange={(e) => setQuery(e.target.value)} />
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>+ Yeni kullanıcı</button>
      </div>
      {loading && <Spinner />}
      <Alert>{error}</Alert>
      {!loading && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Ad soyad</th><th>E-posta</th><th>Telefon</th><th>Rol</th><th>Rezervasyon</th><th>Kayıt</th><th className="actions-col"></th></tr>
            </thead>
            <tbody>
              {filtered.map((u) => {
                const isMe = u.id === me.id
                return (
                  <tr key={u.id}>
                    <td><strong>{u.fullName}</strong>{isMe && <span className="sub">(siz)</span>}</td>
                    <td>{u.email}</td>
                    <td>{u.phone ?? '—'}</td>
                    <td><span className={`badge badge-${ROLE_TONES[u.role]}`}>{ROLE_LABELS[u.role]}</span></td>
                    <td>{u.reservationCount}</td>
                    <td className="muted">{new Date(u.createdAt).toLocaleDateString('tr-TR')}</td>
                    <td className="actions-col">
                      <div className="row-actions">
                        <button type="button" className="btn btn-ghost btn-xs" onClick={() => setEditing(u)}>Düzenle</button>
                        <button type="button" className="btn btn-ghost btn-xs danger" disabled={isMe}
                                title={isMe ? 'Kendi hesabınızı silemezsiniz' : undefined} onClick={() => handleDelete(u)}>
                          Sil
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <UserForm
          initial={editing}
          isMe={editing.id === me.id}
          onClose={() => setEditing(null)}
          onSaved={(saved, isNew) => {
            setEditing(null)
            notify('success', `${saved.fullName} ${isNew ? 'oluşturuldu' : 'güncellendi'}.`)
            reload()
          }}
        />
      )}
    </>
  )
}

/** Yeni kullanıcıda e-posta + şifre zorunlu; düzenlemede e-posta değişmez, şifre alanı isteğe bağlı sıfırlamadır. */
function UserForm({ initial, isMe, onClose, onSaved }) {
  const isNew = !initial.id
  const [form, setForm] = useState({
    fullName: initial.fullName ?? '',
    email: initial.email ?? '',
    phone: initial.phone ?? '',
    role: initial.role ?? 'RECEPTIONIST',
    password: '',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setFieldErrors({})
    try {
      const saved = isNew
        ? await api.createUser({ fullName: form.fullName, email: form.email, phone: form.phone, role: form.role, password: form.password })
        : await api.updateUser(initial.id, { fullName: form.fullName, phone: form.phone, role: form.role, newPassword: form.password })
      onSaved(saved, isNew)
    } catch (err) {
      const fe = getFieldErrors(err)
      // Backend alan adları (newPassword) ile formdaki alan adını (password) eşle
      if (fe.newPassword) fe.password = fe.newPassword
      setFieldErrors(fe)
      setError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <Modal title={isNew ? 'Yeni kullanıcı' : `Düzenle: ${initial.fullName}`} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <Alert>{error}</Alert>
        <FormField label="Ad soyad" name="fullName" value={form.fullName} onChange={set} error={fieldErrors.fullName} required />
        {isNew ? (
          <FormField label="E-posta" name="email" type="email" value={form.email} onChange={set} error={fieldErrors.email} required />
        ) : (
          <FormField label="E-posta" name="email" value={form.email} readOnly disabled hint="E-posta giriş kimliğidir, değiştirilemez." />
        )}
        <div className="form-row">
          <FormField label="Telefon" name="phone" type="tel" value={form.phone} onChange={set} error={fieldErrors.phone} />
          <Field label="Rol" htmlFor="user-role" error={fieldErrors.role} hint={isMe ? 'Kendi rolünüzü değiştiremezsiniz.' : undefined}>
            <select id="user-role" name="role" value={form.role} onChange={set} disabled={isMe}>
              {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
        </div>
        <FormField
          label={isNew ? 'Şifre' : 'Yeni şifre'}
          name="password" type="password" autoComplete="new-password"
          value={form.password} onChange={set} error={fieldErrors.password}
          hint={isNew ? 'En az 6 karakter' : 'Boş bırakılırsa şifre değişmez. Doldurursanız kullanıcının şifresi sıfırlanır.'}
          required={isNew}
        />
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Vazgeç</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</button>
        </div>
      </form>
    </Modal>
  )
}
