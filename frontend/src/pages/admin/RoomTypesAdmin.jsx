import { useState } from 'react'
import * as api from '../../api/adminApi'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import Alert from '../../components/Alert'
import FormField, { Field } from '../../components/FormField'
import Modal from '../../components/Modal'
import Spinner from '../../components/Spinner'
import useAsyncList from '../../hooks/useAsyncList'
import { formatTRY } from '../../utils/format'

const EMPTY = {
  name: '', description: '', longDescription: '', pricePerNight: '', capacity: 2,
  sizeSqm: '', bedType: '', viewType: '', imageUrl: '', images: '', amenities: '',
}

/** Çok satırlı metin <-> liste: her satır bir öğe (galeri adresi veya olanak) */
const toLines = (list) => (list ?? []).join('\n')
const fromLines = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean)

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
    name: initial.name ?? '',
    description: initial.description ?? '',
    longDescription: initial.longDescription ?? '',
    pricePerNight: initial.pricePerNight ?? '',
    capacity: initial.capacity ?? 2,
    sizeSqm: initial.sizeSqm ?? '',
    bedType: initial.bedType ?? '',
    viewType: initial.viewType ?? '',
    imageUrl: initial.imageUrl ?? '',
    images: toLines(initial.images),
    amenities: toLines(initial.amenities),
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
    const num = (v) => (v === '' || v == null ? null : Number(v))
    const body = {
      name: form.name,
      description: form.description,
      longDescription: form.longDescription,
      pricePerNight: num(form.pricePerNight),
      capacity: num(form.capacity),
      sizeSqm: num(form.sizeSqm),
      bedType: form.bedType,
      viewType: form.viewType,
      imageUrl: form.imageUrl,
      images: fromLines(form.images),
      amenities: fromLines(form.amenities),
    }
    try {
      const saved = isNew ? await api.createRoomType(body) : await api.updateRoomType(initial.id, body)
      onSaved(saved, isNew)
    } catch (err) {
      // Liste elemanı hataları "images[2]" gibi gelir; ilgili alanın altında göstermek için grupla
      const fe = getFieldErrors(err)
      Object.keys(fe).forEach((k) => {
        const base = k.replace(/\[\d+\]$/, '')
        if (base !== k && !fe[base]) fe[base] = fe[k]
      })
      setFieldErrors(fe)
      setError(getErrorMessage(err))
      setSaving(false)
    }
  }

  const galleryPreview = [form.imageUrl, ...fromLines(form.images)].filter((u) => u.startsWith('http'))

  return (
    <Modal title={isNew ? 'Yeni oda tipi' : `Düzenle: ${initial.name}`} onClose={onClose} wide>
      <form onSubmit={handleSubmit} noValidate>
        <Alert>{error}</Alert>
        <FormField label="Ad" name="name" value={form.name} onChange={set} error={fieldErrors.name} required />
        <Field label="Kısa açıklama" htmlFor="rt-desc" error={fieldErrors.description} hint="Kartlarda ve listelerde görünür (1-2 cümle).">
          <textarea id="rt-desc" name="description" rows={2} value={form.description} onChange={set} />
        </Field>
        <Field label="Detaylı açıklama" htmlFor="rt-long" error={fieldErrors.longDescription} hint="Oda sayfasında görünür. Paragrafları boş satırla ayırın.">
          <textarea id="rt-long" name="longDescription" rows={6} value={form.longDescription} onChange={set} />
        </Field>
        <div className="form-row">
          <FormField label="Gecelik fiyat (TL)" name="pricePerNight" type="number" min="0" step="0.01"
                     value={form.pricePerNight} onChange={set} error={fieldErrors.pricePerNight} required />
          <FormField label="Kapasite (kişi)" name="capacity" type="number" min="1" max="10"
                     value={form.capacity} onChange={set} error={fieldErrors.capacity} required />
        </div>
        <div className="form-row">
          <FormField label="Büyüklük (m²)" name="sizeSqm" type="number" min="5" max="1000"
                     value={form.sizeSqm} onChange={set} error={fieldErrors.sizeSqm} />
          <FormField label="Yatak tipi" name="bedType" placeholder="King yatak"
                     value={form.bedType} onChange={set} error={fieldErrors.bedType} />
        </div>
        <FormField label="Manzara" name="viewType" placeholder="Boğaz manzarası"
                   value={form.viewType} onChange={set} error={fieldErrors.viewType} />
        <FormField label="Kapak görseli" name="imageUrl" type="url" placeholder="https://..."
                   value={form.imageUrl} onChange={set} error={fieldErrors.imageUrl} />
        <Field label="Galeri görselleri" htmlFor="rt-images" error={fieldErrors.images} hint="Her satıra bir görsel adresi (en fazla 12).">
          <textarea id="rt-images" name="images" rows={4} value={form.images} onChange={set} placeholder="https://..." />
        </Field>
        {galleryPreview.length > 0 && (
          <div className="preview-strip">{galleryPreview.map((u) => <img key={u} src={u} alt="" />)}</div>
        )}
        <Field label="Oda olanakları" htmlFor="rt-amenities" error={fieldErrors.amenities} hint="Her satıra bir olanak (ör. Yağmur duşu).">
          <textarea id="rt-amenities" name="amenities" rows={5} value={form.amenities} onChange={set} />
        </Field>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Vazgeç</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</button>
        </div>
      </form>
    </Modal>
  )
}
