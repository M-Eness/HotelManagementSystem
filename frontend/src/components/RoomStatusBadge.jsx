import { ROOM_STATUS } from '../utils/status'

export default function RoomStatusBadge({ status }) {
  const s = ROOM_STATUS[status] ?? { label: status, tone: 'neutral' }
  return <span className={`badge badge-${s.tone}`}>{s.label}</span>
}
