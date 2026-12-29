import Photo from './Photo'
import Activate from './Activate'
import {publicClient} from '../../../lib/server'
import {isUUID,whatsappLink,phoneLink} from '../../../lib/shared.mjs'
import {categoryInfo,profileDetails} from '../../profile-categories.mjs'
import {extraPetPublicDetails,mailLink} from '../../pet-profile.mjs'
export const dynamic='force-dynamic'
export const metadata={title:'Perfil | ClickID',robots:{index:false,follow:false}}
export default async function Profile({params}){
 const {id}=await params
 if(!isUUID(id)) return <Unavailable/>
 let result
 try {result=await publicClient().rpc('get_public_profile',{profile_id:id}).maybeSingle()} catch {return <Unavailable error/>}
 if(result.error) return <Unavailable error/>
 const p=result.data
 if(!p){try{const status=await publicClient().rpc('clickid_tag_status',{p_id:id});if(!status.error&&status.data==='available')return <Activate id={id}/>}catch{}return <Unavailable/>}
 // The RPC returns only explicitly public fields. Failure never falls back to the private table.
 let extra={}
 if(p.category==='mascota'){
  try {const response=await publicClient().rpc('get_public_pet_details',{profile_id:id});if(!response.error&&response.data&&typeof response.data==='object')extra=response.data}catch {}
 }
 const info=categoryInfo(p.category), details=[...profileDetails(p),...extraPetPublicDetails(extra)]
 const mail=mailLink(extra.contact_email)
 const wa=whatsappLink(p.whatsapp,p.name), tel=phoneLink(p.phone)
 return <section className="public-card">
 {p.lost&&<div className="lost-banner">⚠ {info.lostLabel} · Ayudanos a contactar a su dueño</div>}
 <Photo id={id} name={p.name} category={p.category}/>
 <div className="profile-heading"><span className="pill">{info.label}</span><h1>{p.name}</h1></div>
 <div className="detail recovery-contact"><h2>Contacto</h2>{p.contact_name&&<p>{p.contact_name}</p>}{p.city&&<p>📍 {p.city}</p>}
 {extra.contact_neighborhood&&<p>Barrio: {extra.contact_neighborhood}</p>}{extra.contact_address&&<p className="preserve">Domicilio: {extra.contact_address}</p>}
 {wa&&<a href={wa} className="button primary full" target="_blank" rel="noopener noreferrer">Contactar por WhatsApp</a>}
 {tel&&<a href={tel} className="button secondary full">Llamar al contacto</a>}
 {mail&&<a href={mail} className="button secondary full">Enviar correo electrónico</a>}
 {!wa&&!tel&&!mail&&<p>No hay un medio de contacto directo publicado.</p>}</div>
 {(details.length>0||p.description)&&<div className="detail"><h2>Sobre {p.name}</h2>
 {details.length>0&&<dl className="profile-details">{details.map(d=><div key={d.label}><dt>{d.label}</dt><dd>{d.value}</dd></div>)}</dl>}
 {p.description&&<p className="preserve">{p.description}</p>}</div>}
 <p className="muted center">Gracias por ayudar. ❤️</p>
 </section>
}
function Unavailable({error=false}){return <section className="public-card center"><div className="empty-icon" aria-hidden="true">▦</div><h1>{error?'No pudimos cargar el perfil':'Perfil no disponible'}</h1><p>{error?'Intentá nuevamente en unos minutos.':'Este QR no corresponde a un perfil publicado.'}</p></section>}
