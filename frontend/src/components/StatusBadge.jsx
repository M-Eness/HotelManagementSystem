import { RESERVATION_STATUS } from '../utils/status'

export default function StatusBadge({ status }) {
  const s = RESERVATION_STATUS[status] ?? { label: status, tone: 'neutral' }
  return <span className={`badge badge-${s.tone}`}>{s.label}</span>
}
