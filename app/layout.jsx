import './style.css'
import Link from 'next/link'
export const metadata={title:'HuellaQR | Identificación inteligente',description:'Un QR para ayudar a que vuelvan a casa.'}
export default function Layout({children}) {
 return <html lang="es"><body><header><nav className="nav"><Link href="/" className="brand"><span className="brand-icon">🐾</span> Huella<span>QR</span></Link><Link href="/admin" className="navlink">Administración ↗</Link></nav></header><main>{children}</main><footer>HuellaQR · Identificación inteligente</footer></body></html>
}
