import { useState } from 'react'
import * as api from '../../api/adminApi'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import Alert from '../../components/Alert'
import FormField, { Field } from '../../components/FormField'
import Modal from '../../components/Modal'
import Spinner from '../../components/Spinner'
import useAsyncList from '../../hooks/useAsyncList'
import { formatTRY } from '../../utils/format'

const EMPTY = { name: '', description: '', pricePerNight: '', capacity: 2, imageUrl: '' }

export default function RoomTypesAdmin({ notify }) {
  const { items, error, loading, reload } = useAsyncList(api.listRoomTypes)
  const [editing, setEditing] = useState(null)   // null: kapalı, {}: yeni kayıt, {id,...}: düzenleme

  const handleDelete = async (rt) => {
    if (!window.confirm(`"${rt.name}" oda tipi silinsin mi?`)) return
    try {
      await api.deleteRoomType(rt.id)
      notify('success', `"${rt.name}" silindi.`)
      reload()
    } catch (err) {
      notify('error', getErrorMessage(err))   // ör. 409: bu tipe bağlı odalar var
    }
  }

  return (
    <>
      <div className="toolbar end">
        <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>+ Yeni oda tipi</button>
      </div>
      {loading && <Spinner />}
      <Alert>{error}</Alert>
      {!loading && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th></th><th>Ad</th><th>Kapasite</th><th className="num">Gecelik</th><th>Oda</th><th>Puan</th><th className="actions-col"></th></tr>
            </thead>
            <tbody>
              {items.map((rt) => (
                <tr key={rt.id}>
                  <td className="thumb-cell">{rt.imageUrl ? <img src={rt.imageUrl} alt="" /> : <span className="thumb-empty" />}</td>
                  <td><strong>{rt.name}</strong><span className="sub clamp">{rt.description}</span></td>
                  <td>{rt.capacity} kişi</td>
                  <td className="num">{formatTRY(rt.pricePerNight)}</td>
                  <td>{rt.roomCount}</td>
                  <td>{rt.averageRating != null ? `★ ${rt.averageRating.toFixed(1)}` : '—'}</td>
                  <td className="actions-col">
                    <div className="row-actions">
                      <button type="button" className="btn btn-ghost btn-xs" onClick={() => setEditing(rt)}>Düzenle</button>
                      <button type="button" className="btn btn-ghost btn-xs danger" onClick={() => handleDelete(rt)}>Sil</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <RoomTypeForm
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

/** Ekleme ve düzenleme için ortak form. initial.id varsa PUT, yoksa POST. */
function RoomTypeForm({ initial, onClose, onSaved }) {
  const isNew = !initial.id
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    ...initial,
    description: initial.description ?? '',
    imageUrl: initial.imageUrl ?? '',
  }))
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setFieldErrors({})
    const body = {
      name: form.name,
      description: form.description,
      pricePerNight: form.pricePerNight === '' ? null : Number(form.pricePerNight),
      capacity: form.capacity === '' ? null : Number(form.capacity),
      imageUrl: form.imageUrl,
    }
    try {
      const saved = isNew ? await api.createRoomType(body) : await api.updateRoomType(initial.id, body)
      onSaved(saved, isNew)
    } catch (err) {
      setFieldErrors(getFieldErrors(err))
      setError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <Modal title={isNew ? 'Yeni oda tipi' : `Düzenle: ${initial.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <Alert>{error}</Alert>
        <FormField label="Ad" name="name" value={form.name} onChange={set} error={fieldErrors.name} required />
        <Field label="Açıklama" htmlFor="rt-desc" error={fieldErrors.description}>
          <textarea id="rt-desc" name="description" rows={3} value={form.description} onChange={set} />
        </Field>
        <div className="form-row">
          <FormField label="Gecelik fiyat (TL)" name="pricePerNight" type="number" min="0" step="0.01"
                     value={form.pricePerNight} onChange={set} error={fieldErrors.pricePerNight} required />
          <FormField label="Kapasite (kişi)" name="capacity" type="number" min="1" max="10"
                     value={form.capacity} onChange={set} error={fieldErrors.capacity} required />
        </div>
        <FormField label="Görsel adresi" name="imageUrl" type="url" placeholder="https://..."
                   value={form.imageUrl} onChange={set} error={fieldErrors.imageUrl} hint="İsteğe bağlı" />
        {form.imageUrl.startsWith('http') && <img className="form-preview" src={form.imageUrl} alt="Önizleme" />}
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Vazgeç</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</button>
        </div>
      </form>
    </Modal>
  )
}
