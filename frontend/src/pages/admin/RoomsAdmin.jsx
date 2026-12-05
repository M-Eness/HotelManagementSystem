import { useCallback, useEffect, useState } from 'react'
import * as api from '../../api/adminApi'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import Alert from '../../components/Alert'
import FormField, { Field } from '../../components/FormField'
import Modal from '../../components/Modal'
import RoomStatusBadge from '../../components/RoomStatusBadge'
import Spinner from '../../components/Spinner'
import useAsyncList from '../../hooks/useAsyncList'
import { MANUAL_ROOM_STATUSES, ROOM_STATUS } from '../../utils/status'

export default function RoomsAdmin({ notify }) {
  const [typeFilter, setTypeFilter] = useState('')
  // useCallback: filtre değişmedikçe aynı fonksiyon kalsın; değişince useAsyncList listeyi yeniden yükler
  const loader = useCallback(() => api.listRooms(typeFilter || undefined), [typeFilter])
  const { items, error, loading, reload } = useAsyncList(loader)
  const [roomTypes, setRoomTypes] = useState([])
  const [editing, setEditing] = useState(null)

  useEffect(() => {
    api.listRoomTypes().then(setRoomTypes).catch(() => {})
  }, [])

  const handleStatus = async (room, status) => {
    try {
      await api.updateRoomStatus(room.id, status)
      notify('success', `Oda ${room.roomNumber}: ${ROOM_STATUS[status].label}`)
      reload()
    } catch (err) {
      notify('error', getErrorMessage(err))
    }
  }

  const handleDelete = async (room) => {
    if (!window.confirm(`${room.roomNumber} numaralı oda silinsin mi?`)) return
    try {
      await api.deleteRoom(room.id)
      notify('success', `Oda ${room.roomNumber} silindi.`)
      reload()
    } catch (err) {
      notify('error', getErrorMessage(err))   // 409: rezervasyon geçmişi olan oda silinemez
    }
  }

  return (
    <>
      <div className="toolbar">
        <div className="field">
          <label htmlFor="room-type-filter">Oda tipi</label>
          <select id="room-type-filter" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">Tümü</option>
            {roomTypes.map((rt) => <option key={rt.id} value={rt.id}>{rt.name}</option>)}
          </select>
        </div>
        <div className="grow" />
        <button type="button" className="btn btn-primary" onClick={() => setEditing({})} disabled={!roomTypes.length}>
          + Yeni oda
        </button>
      </div>
      {loading && <Spinner />}
      <Alert>{error}</Alert>
      {!loading && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Oda no</th><th>Kat</th><th>Tip</th><th>Durum</th><th>Durumu değiştir</th><th className="actions-col"></th></tr>
            </thead>
            <tbody>
              {items.map((room) => (
                <tr key={room.id}>
                  <td><strong>{room.roomNumber}</strong></td>
                  <td>{room.floor}</td>
                  <td>{room.roomTypeName}</td>
                  <td><RoomStatusBadge status={room.status} /></td>
                  <td>
                    {room.status === 'OCCUPIED' ? (
                      <span className="muted small">Check-out bekleniyor</span>
                    ) : (
                      <select className="select-sm" value={room.status} aria-label={`Oda ${room.roomNumber} durumu`}
                              onChange={(e) => handleStatus(room, e.target.value)}>
                        {MANUAL_ROOM_STATUSES.map((s) => <option key={s} value={s}>{ROOM_STATUS[s].label}</option>)}
                      </select>
                    )}
                  </td>
                  <td className="actions-col">
                    <div className="row-actions">
                      <button type="button" className="btn btn-ghost btn-xs" onClick={() => setEditing(room)}>Düzenle</button>
                      <button type="button" className="btn btn-ghost btn-xs danger" onClick={() => handleDelete(room)}>Sil</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <RoomForm
          initial={editing}
          roomTypes={roomTypes}
          onClose={() => setEditing(null)}
          onSaved={(saved, isNew) => {
            setEditing(null)
            notify('success', `Oda ${saved.roomNumber} ${isNew ? 'eklendi' : 'güncellendi'}.`)
            reload()
          }}
        />
      )}
    </>
  )
}

function RoomForm({ initial, roomTypes, onClose, onSaved }) {
  const isNew = !initial.id
  const [form, setForm] = useState({
    roomNumber: initial.roomNumber ?? '',
    floor: initial.floor ?? 1,
    roomTypeId: initial.roomTypeId ?? roomTypes[0]?.id ?? '',
    status: initial.status ?? 'AVAILABLE',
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
    const body = {
      roomNumber: form.roomNumber,
      floor: form.floor === '' ? null : Number(form.floor),
      roomTypeId: Number(form.roomTypeId),
      // Dolu odanın durumu formdan değiştirilmez (check-out ile değişir)
      status: form.status === 'OCCUPIED' ? undefined : form.status,
    }
    try {
      const saved = isNew ? await api.createRoom(body) : await api.updateRoom(initial.id, body)
      onSaved(saved, isNew)
    } catch (err) {
      setFieldErrors(getFieldErrors(err))
      setError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <Modal title={isNew ? 'Yeni oda' : `Düzenle: Oda ${initial.roomNumber}`} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <Alert>{error}</Alert>
        <div className="form-row">
          <FormField label="Oda numarası" name="roomNumber" value={form.roomNumber} onChange={set}
                     error={fieldErrors.roomNumber} required />
          <FormField label="Kat" name="floor" type="number" min="0" max="100" value={form.floor} onChange={set}
                     error={fieldErrors.floor} required />
        </div>
        <Field label="Oda tipi" htmlFor="room-type" error={fieldErrors.roomTypeId}>
          <select id="room-type" name="roomTypeId" value={form.roomTypeId} onChange={set}>
            {roomTypes.map((rt) => <option key={rt.id} value={rt.id}>{rt.name}</option>)}
          </select>
        </Field>
        <Field label="Durum" htmlFor="room-status">
          {form.status === 'OCCUPIED' ? (
            <input id="room-status" value="Dolu (check-out ile değişir)" disabled />
          ) : (
            <select id="room-status" name="status" value={form.status} onChange={set}>
              {MANUAL_ROOM_STATUSES.map((s) => <option key={s} value={s}>{ROOM_STATUS[s].label}</option>)}
            </select>
          )}
        </Field>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Vazgeç</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</button>
        </div>
      </form>
    </Modal>
  )
}
