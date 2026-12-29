import './style.css'
import Link from 'next/link'
export const metadata = {
  title: 'ClickID | Identificación inteligente',
  description: 'Identificación con QR para mascotas, objetos y equipajes.',
}
export function BrandMark({className = ''}) {
  return <span className={'clickid-mark '+className} aria-hidden="true"><span className="mark-hole"/><span className="mark-scan"><i/><i/><i/><i/></span></span>
}
export default function Layout({children}) {
  return <html lang="es"><body>
    <header><nav className="nav"><Link href="/" className="brand"><BrandMark/><span className="wordmark">Click<span>ID</span></span></Link><Link href="/admin" className="navlink">Mi panel <span aria-hidden="true">↗</span></Link></nav></header>
    <main>{children}</main><footer>ClickID · Identificación inteligente</footer>
  </body></html>
}
