import { Link, useLocation } from 'react-router'

/**
 * Ana sayfa bağlantısı (logo). Başka bir sayfadaysan ana sayfaya gider; zaten ana sayfadaysan
 * en üste kayar. Aynı adrese tıklayınca React Router hiçbir şey yapmadığı için bu ayrımı biz yapıyoruz.
 */
export default function HomeLink({ className, onClick, children, ...rest }) {
  const { pathname, hash } = useLocation()

  const handleClick = (e) => {
    onClick?.(e)
    if (pathname === '/' && !hash) {
      e.preventDefault()   // aynı adrese tekrar gitme, sadece yukarı kay
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <Link to="/" className={className} onClick={handleClick} {...rest}>
      {children}
    </Link>
  )
}
