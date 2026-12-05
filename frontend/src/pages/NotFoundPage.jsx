import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="container page">
      <div className="empty-state">
        <h1>Sayfa bulunamadı</h1>
        <p>Aradığınız sayfa taşınmış veya hiç var olmamış olabilir.</p>
        <Link to="/" className="btn btn-primary">Ana sayfaya dön</Link>
      </div>
    </div>
  )
}
