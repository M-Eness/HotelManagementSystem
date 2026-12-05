import { useState } from 'react'
import * as api from '../../api/adminApi'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import Alert from '../../components/Alert'
import FormField, { Field } from '../../components/FormField'
import Modal from '../../components/Modal'
import Spinner from '../../components/Spinner'
import useAsyncList from '../../hooks/useAsyncList'
import { formatTRY } from '../../utils/format'

export default function ExtrasAdmin({ notify }) {
  const { items, error, loading, reload } = useAsyncList(api.listExtras)
  const [editing, setEditing] = useState(null)

  /** Aktif/pasif: kaydın tamamı PUT ile gönderilir, sadece active alanı değişir */
  const toggleActive = async (x) => {
    try {
      await api.updateExtra(x.id, { name: x.name, description: x.description, price: x.price, active: !x.active })
      notify('success', `"${x.name}" ${x.active ? 'pasif yapıldı (yeni rezervasyonlarda görünmez)' : 'aktif yapıldı'}.`)
      reload()
    } catch (err) {
      notify('error', getErrorMessage(err))
    }
  }

  const handleDelete = async (x) => {
    if (!window.confirm(`"${x.name}" hizmeti silinsin mi?`)) return
    try {
      await api.deleteExtra(x.id)
      notify('success', `"${x.name}" silindi.`)
      reload()
    } catch (err) {
      notify('error', getErrorMessage(err))   // 409: rezervasyonlarda kullanılmış -> pasif yapın
    }
  }

  return (
    <>
      <div className="toolbar end">
        <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>+ Yeni hizmet</button>
      </div>
      {loading && <Spinner />}
      <Alert>{error}</Alert>
      {!loading && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Hizmet</th><th className="num">Fiyat</th><th>Durum</th><th className="actions-col"></th></tr>
            </thead>
            <tbody>
              {items.map((x) => (
                <tr key={x.id} className={x.active ? '' : 'row-muted'}>
                  <td><strong>{x.name}</strong><span className="sub">{x.description}</span></td>
                  <td className="num">{formatTRY(x.price)}</td>
                  <td>
                    <label className="switch">
                      <input type="checkbox" checked={x.active} onChange={() => toggleActive(x)} />
                      <span>{x.active ? 'Aktif' : 'Pasif'}</span>
                    </label>
                  </td>
                  <td className="actions-col">
                    <div className="row-actions">
                      <button type="button" className="btn btn-ghost btn-xs" onClick={() => setEditing(x)}>Düzenle</button>
                      <button type="button" className="btn btn-ghost btn-xs danger" onClick={() => handleDelete(x)}>Sil</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <ExtraForm
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={(saved, isNew) => {
            setEditing(null)
            notify('success', `"${saved.name}" ${isNew ? 'eklendi' : 'güncellendi'}.`)
            reload()
          }}
        />
      )}
    </>
  )
}

function ExtraForm({ initial, onClose, onSaved }) {
  const isNew = !initial.id
  const [form, setForm] = useState({
    name: initial.name ?? '',
    description: initial.description ?? '',
    price: initial.price ?? '',
    active: initial.active ?? true,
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
    const body = { ...form, price: form.price === '' ? null : Number(form.price) }
    try {
      const saved = isNew ? await api.createExtra(body) : await api.updateExtra(initial.id, body)
      onSaved(saved, isNew)
    } catch (err) {
      setFieldErrors(getFieldErrors(err))
      setError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <Modal title={isNew ? 'Yeni ek hizmet' : `Düzenle: ${initial.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <Alert>{error}</Alert>
        <FormField label="Ad" name="name" value={form.name} onChange={set} error={fieldErrors.name} required />
        <Field label="Açıklama" htmlFor="x-desc" error={fieldErrors.description}>
          <textarea id="x-desc" name="description" rows={2} value={form.description} onChange={set} />
        </Field>
        <FormField label="Fiyat (TL)" name="price" type="number" min="0" step="0.01" value={form.price}
                   onChange={set} error={fieldErrors.price} required />
        <label className="switch">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
          <span>Aktif (yeni rezervasyonlara eklenebilir)</span>
        </label>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Vazgeç</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</button>
        </div>
      </form>
    </Modal>
  )
}
