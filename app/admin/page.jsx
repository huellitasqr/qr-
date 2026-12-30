'use client'
import {useEffect,useState,useRef} from 'react'
import QRCode from 'qrcode'
import {browserClient} from '../../lib/client'
import {emptyProfile,profileLink,validatePhoto,whatsappLink,phoneLink} from '../../lib/shared.mjs'
import {categoryEntries,categoryInfo,isCategory,filterProfiles} from '../profile-categories.mjs'
import {extraDefaults,petFieldsFromRow,prepareExtraFields,privacyControls,petPrivacyControls} from '../pet-profile.mjs'

const contactFields=[['contact_name','Nombre del contacto',80,'Ej. María'],['phone','Teléfono con código de país',25,'+54 2262 …'],['whatsapp','WhatsApp con código de país',25,'5492262…'],['city','Localidad',100,'Ej. Necochea']]
const initialForm={...emptyProfile,...extraDefaults}
const keys=Object.keys(emptyProfile)
function errText(e){return e?.message||'Ocurrió un error. Volvé a intentar.'}
function pull(row){return {...Object.fromEntries(keys.map(k=>[k,row[k]??emptyProfile[k]])),...petFieldsFromRow(row)}}
function download(url,name){const a=document.createElement('a');a.href=url;a.download=name;a.click()}
export default function Admin(){
 const [client,setClient]=useState(null),[user,setUser]=useState(undefined)
 const [email,setEmail]=useState(''),[password,setPassword]=useState('')
 const [rows,setRows]=useState([]),[search,setSearch]=useState(''),[loading,setLoading]=useState(false)
 const [categoryFilter,setCategoryFilter]=useState('all'),[statusFilter,setStatusFilter]=useState('all')
 const [error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false)
 const [editing,setEditing]=useState(null),[form,setForm]=useState(initialForm),[file,setFile]=useState(null),[removePhoto,setRemovePhoto]=useState(false),[preview,setPreview]=useState(''),[consent,setConsent]=useState(false)
 const [qr,setQr]=useState(null),[operator,setOperator]=useState(false)
 const alive=useRef(0), editorRef=useRef(null), qrRef=useRef(null)
 useEffect(()=>{
  let subscription,active=true
  try{
   const c=browserClient();setClient(c)
   c.auth.getSession().then(({data,error})=>{if(active){if(error)setError(errText(error));setUser(data.session?.user||null)}})
   subscription=c.auth.onAuthStateChange((_event,session)=>{if(active)setUser(session?.user||null)}).data.subscription
  }catch(e){setError(errText(e));setUser(null)}
  return()=>{active=false;subscription?.unsubscribe()}
 },[])
 async function refresh(){
  const seq=++alive.current
  setLoading(true)
  try{
   const {data,error}=await client.from('qr_profiles').select('*').eq('owner_id',user.id).order('created_at',{ascending:false})
   if(error)throw error
   if(seq===alive.current)setRows(data||[])
  }catch(e){if(seq===alive.current)setError(errText(e))}
  finally{if(seq===alive.current)setLoading(false)}
 }
 useEffect(()=>{
  setOperator(false);setRows([]);setEditing(null);setQr(null);
  if(user&&client) {refresh();let active=true;client.rpc('clickid_is_operator').then(({data})=>{if(active)setOperator(data===true)});return()=>{active=false;++alive.current}}
  else{setOperator(false);++alive.current;setRows([]);setEditing(null);setQr(null)}
  return()=>{++alive.current}
 },[user?.id,client])
 async function login(e){e.preventDefault();setBusy(true);setError('')
  try{const {error}=await client.auth.signInWithPassword({email,password});if(error)throw error;setPassword('')}
  catch(e){setError(errText(e))}finally{setBusy(false)}
 }
 async function logout(){setBusy(true);setError('');try{const {error}=await client.auth.signOut();if(error)throw error;setNotice('');setRows([]);setEditing(null);setQr(null)}catch(e){setError(errText(e))}finally{setBusy(false)}}
 function open(row,category='mascota'){if(!row&&!operator){setError('Para crear un perfil, escaneá una identificación ClickID y activala con su código privado.');return}if(row===null||!row){setCategoryFilter(category);setStatusFilter('all');setSearch('')}setQr(null);setError('');setNotice('');setEditing(row||{});setForm(row?pull(row):{...initialForm,category});setFile(null);setRemovePhoto(false);setPreview('');setConsent(false)}
 useEffect(()=>{
  if(!user||!rows.length)return
  const url=new URL(window.location.href),id=url.searchParams.get('editar')
  const row=rows.find(r=>r.id===id)
  if(row){open(row);url.searchParams.delete('editar');window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash)}
 },[rows,user?.id])
 useEffect(()=>{
  let active=true,url='' 
  setPreview('')
  if(file){url=URL.createObjectURL(file);setPreview(url)}
  else if(editing?.photo_url&&!removePhoto&&client){client.storage.from('profile-photos').createSignedUrl(editing.photo_url,120).then(({data})=>{if(active&&data)setPreview(data.signedUrl)})}
  return()=>{active=false;if(url)URL.revokeObjectURL(url)}
 },[file,editing,removePhoto,client])
 useEffect(()=>{if(editing)editorRef.current?.scrollIntoView({block:'start',behavior:'auto'})},[editing])
 useEffect(()=>{if(qr)qrRef.current?.scrollIntoView({block:'start',behavior:'auto'})},[qr])
 const change=(key,value)=>{setForm(prev=>({...prev,[key]:value}));setConsent(false)}
 async function save(e){
  e.preventDefault();if(busy)return
  if(!editing?.id&&!operator){setError('Primero activá una identificación ClickID.');return}
  setError('');setNotice('');setBusy(true)
  let uploaded='',committed=false
  try{
   const payload={...Object.fromEntries(keys.map(k=>[k,typeof form[k]==='string'?form[k].trim():form[k]])),...prepareExtraFields(form)}
   if(!payload.name)throw new Error('Ingresá un nombre.')
   if(!isCategory(payload.category))throw new Error('Seleccioná un tipo de perfil disponible.')
   if(payload.is_public&&!consent)throw new Error('Confirmá la autorización para publicar los datos.')
   if(payload.whatsapp&&!whatsappLink(payload.whatsapp,payload.name))throw new Error('WhatsApp debe incluir el código internacional (8 a 15 dígitos).')
   if(payload.phone&&!phoneLink(payload.phone))throw new Error('Revisá el formato del teléfono.')
   const old=editing.photo_url||null
   let path=removePhoto?null:old
   if(file){const ext=validatePhoto(file);uploaded=user.id+'/'+crypto.randomUUID()+'.'+ext
    const {error}=await client.storage.from('profile-photos').upload(uploaded,file,{contentType:file.type,upsert:false})
    if(error)throw error
    path=uploaded
   }
   payload.photo_url=path
   const query=editing.id?client.from('qr_profiles').update(payload).eq('id',editing.id).eq('owner_id',user.id):client.from('qr_profiles').insert({...payload,owner_id:user.id})
   const {error}=await query.select('id').single()
   if(error)throw error
   committed=true
   let cleanup=''
   if(old&&old!==path){const {error}=await client.storage.from('profile-photos').remove([old]);if(error)cleanup=' No se pudo eliminar la foto anterior del almacenamiento.'}
   setCategoryFilter(payload.category);setStatusFilter('all');setSearch('');setEditing(null);setFile(null);setNotice('Perfil guardado.'+cleanup);await refresh()
  }catch(e){if(uploaded&&!committed){await client.storage.from('profile-photos').remove([uploaded])}setError(errText(e))}
  finally{setBusy(false)}
 }
 async function erase(row){
  if(!window.confirm('¿Eliminar definitivamente el perfil de '+row.name+'? Su QR dejará de funcionar. Podés despublicarlo en lugar de borrarlo.'))return
  setBusy(true);setError('');setNotice('')
  try{
   const {error}=await client.from('qr_profiles').delete().eq('id',row.id).eq('owner_id',user.id).select('id').single()
   if(error)throw error
   let cleanup=''
   if(row.photo_url){const {error}=await client.storage.from('profile-photos').remove([row.photo_url]);if(error)cleanup=' La foto no pudo eliminarse del almacenamiento.'}
   setNotice('Perfil eliminado.'+cleanup);setQr(null);await refresh()
  }catch(e){setError(e?.code==='23503'?'Esta identificación tiene un QR de stock vinculado. Despublicá el perfil en lugar de eliminarlo.':errText(e))}finally{setBusy(false)}
 }
 async function showQR(row){
  setError('');setQr(null);setEditing(null)
  try{
   const url=profileLink(row.id,process.env.NEXT_PUBLIC_SITE_URL||window.location.origin)
   const options={errorCorrectionLevel:'H',margin:4,color:{dark:'#000000',light:'#ffffff'}}
   const scale=Math.ceil(1024/(QRCode.create(url,options).modules.size+8))
   const png=await QRCode.toDataURL(url,{...options,scale})
   const svg=await QRCode.toString(url,{...options,type:'svg'})
   setQr({row,url,png,svg})
  }catch(e){setError(errText(e))}
 }
 const message=<>{error&&<div role="alert" className="alert error">{error}</div>}{notice&&<div role="status" className="alert success">{notice}</div>}</>
 if(user===undefined)return <div className="login panel center">Cargando…</div>
 if(!user)return <section className="login panel"><span className="eyebrow">ACCESO PROTEGIDO</span><h1>Hola de nuevo</h1><p className="muted">Ingresá con tu cuenta de ClickID.</p>{message}<form onSubmit={login}><label>Correo electrónico<input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Contraseña<input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="button primary full" disabled={busy||!client}>{busy?'Ingresando…':'Ingresar'}</button></form></section>
 const visible=filterProfiles(rows,{category:categoryFilter,status:statusFilter,search})
 const currentCategory=categoryInfo(form.category)
 const newCategory=isCategory(categoryFilter)?categoryFilter:'mascota'
 return <section className="dashboard"><div className="dash-top"><div><span className="eyebrow">CLICKID / {operator?'ADMINISTRACIÓN':'MI CUENTA'}</span><h1>Mis perfiles</h1><p className="muted">{user.email}</p></div><div className="actions">{operator&&<a className="button secondary" href="/admin/stock">Stock de QR</a>}<button className="button secondary" onClick={logout} disabled={busy}>Cerrar sesión</button>{operator&&<button className="button primary" onClick={()=>open(null,newCategory)} disabled={busy}>＋ Nuevo perfil</button>}</div></div>
 <div className="stats"><div><small>Total</small><strong>{rows.length}</strong></div><div><small>Publicados</small><strong>{rows.filter(p=>p.is_public).length}</strong></div><div><small>Perdidos</small><strong>{rows.filter(p=>p.lost).length}</strong></div></div>
 {message}
 <section className="panel category-panel" aria-labelledby="category-heading">
  <div className="section-top"><div><h2 id="category-heading">Categorías</h2><p className="muted">Elegí una categoría para organizar tus identificaciones.</p></div></div>
  <div className="category-filters">
   <button type="button" className={'category-filter '+(categoryFilter==='all'?'selected':'')} aria-pressed={categoryFilter==='all'} onClick={()=>setCategoryFilter('all')}><span className="cat-symbol" aria-hidden="true">▦</span><span>Todos<strong>{rows.length}</strong></span></button>
   {categoryEntries.map(([key,info])=><button type="button" key={key} className={'category-filter '+(categoryFilter===key?'selected':'')} aria-pressed={categoryFilter===key} onClick={()=>setCategoryFilter(key)}><span className="cat-symbol" aria-hidden="true">{info.icon}</span><span>{info.plural}<strong>{rows.filter(row=>row.category===key).length}</strong></span></button>)}
  </div>
 </section>
 { !operator&&<section className="panel"><h2>¿Tenés una nueva identificación?</h2><p>Escaneá su código QR con la cámara de tu celular e ingresá el código privado que recibiste con el producto. Después vas a poder editarlo desde este panel.</p></section>}
 {(editing&&(editing.id||operator))&&<section className="panel editor" ref={editorRef}><div className="section-top"><h2>{editing.id?'Editar perfil':'Nuevo perfil'}</h2><button className="button secondary" disabled={busy} onClick={()=>setEditing(null)}>Cerrar</button></div><form onSubmit={save}>
 <div className="editor-group">
 <h3>Datos de identificación</h3>
 <div className="form-grid"><label>Tipo de perfil<select value={form.category} onChange={e=>change('category',e.target.value)}>{!isCategory(form.category)&&<option value={form.category}>Perfil anterior</option>}{categoryEntries.map(([key,info])=><option key={key} value={key}>{info.label}</option>)}</select></label>
 <label>{currentCategory.nameLabel} *<input required maxLength={80} value={form.name} onChange={e=>change('name',e.target.value)}/></label>
 {currentCategory.fields.map(({key,label,max,placeholder})=><label key={key}>{label}<input maxLength={max} placeholder={placeholder} value={form[key]} onChange={e=>change(key,e.target.value)}/></label>)}</div>
 {form.category==='mascota'&&<div className="form-grid"> 
 <label>Sexo<select value={form.pet_sex} onChange={e=>change('pet_sex',e.target.value)}><option value="">Sin completar</option>{['Macho','Hembra','No especificado'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Fecha de nacimiento<input type="date" value={form.pet_birth_date} max={new Date().toISOString().slice(0,10)} onChange={e=>change('pet_birth_date',e.target.value)}/></label>
 <label>Color<input maxLength={100} value={form.pet_color} placeholder="Ej. blanco y marrón" onChange={e=>change('pet_color',e.target.value)}/></label>
 <label>Esterilización<select value={form.pet_neutered} onChange={e=>change('pet_neutered',e.target.value)}><option value="">Sin completar</option>{['Sí','No','No sé'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Número de microchip (opcional)<input maxLength={60} value={form.pet_microchip} onChange={e=>change('pet_microchip',e.target.value)}/></label>
 <label>Carácter y comportamiento<input maxLength={250} value={form.pet_temperament} placeholder="Ej. tímida, se asusta con ruidos" onChange={e=>change('pet_temperament',e.target.value)}/></label>
 </div>}
 {form.category==='mascota'&&<label>Información veterinaria de la mascota<textarea rows={3} maxLength={600} value={form.pet_vet_notes} placeholder="Solo información del animal, sin datos de salud de personas." onChange={e=>change('pet_vet_notes',e.target.value)}/></label>}
 <label>Descripción<textarea rows={4} maxLength={1500} placeholder={currentCategory.descriptionHint} value={form.description} onChange={e=>change('description',e.target.value)}/></label>
 </div>
 <div className="editor-group"><h3>Contacto de recuperación</h3><p className="muted">Completá los datos aquí y elegí más abajo cuáles serán visibles.</p><div className="form-grid">
 {contactFields.map(([key,label,max,placeholder])=><label key={key}>{label}<input maxLength={max} placeholder={placeholder} value={form[key]} onChange={e=>change(key,e.target.value)}/></label>)}
 {form.category==='mascota'&&<>
 <label>Correo electrónico de contacto<input type="email" maxLength={254} value={form.contact_email} onChange={e=>change('contact_email',e.target.value)}/></label>
 <label>Barrio<input maxLength={100} value={form.contact_neighborhood} onChange={e=>change('contact_neighborhood',e.target.value)}/></label>
 <label>Calle y número (domicilio)<input maxLength={200} value={form.contact_address} onChange={e=>change('contact_address',e.target.value)}/></label>
 </>}
 </div></div>
 <div className="photo-editor">{preview&&<img src={preview} alt="Vista previa"/>}<label>Foto (JPG, PNG o WEBP, máximo 5 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{try{const next=e.target.files[0];if(next)validatePhoto(next);setFile(next||null);setRemovePhoto(false);setConsent(false);setError('')}catch(err){setError(errText(err));e.target.value='';setFile(null)}}}/></label>{(editing.photo_url||file)&&<button className="button secondary" type="button" disabled={busy} onClick={()=>{setFile(null);setRemovePhoto(true);setConsent(false)}}>Quitar foto</button>}</div>
 <div className="editor-group privacy-group">
 <h3>Privacidad del perfil público</h3><p className="muted">Los datos desactivados no se entregan al visitante del QR. El domicilio, correo, microchip e información veterinaria están ocultos inicialmente. Si compartís datos, cualquiera con el enlace podría guardarlos o reenviarlos.</p>
 <div className="privacy-grid">{[...privacyControls,...(form.category==='mascota'?petPrivacyControls:[])].map(([key,label,source])=><label className="privacy-option" key={key}><input type="checkbox" checked={form[key]} onChange={e=>change(key,e.target.checked)}/><span>{label}<small>{source&&!form[source]?'Sin completar':form[key]?'Visible al publicar':'Oculto'}</small></span></label>)}</div>
 {form.category==='mascota'&&form.show_address&&<p className="alert">Atención: el domicilio completo será visible para cualquier persona con el QR. Publicalo sólo con autorización expresa.</p>}
 </div>
 <div className="checks"><p className="muted">Publicá únicamente información autorizada. No incluyas datos médicos de personas, documentos ni claves en campos de texto libre.</p><label><input type="checkbox" checked={form.lost} onChange={e=>change('lost',e.target.checked)}/> {currentCategory.lostAction}</label><label><input type="checkbox" checked={form.is_public} onChange={e=>change('is_public',e.target.checked)}/> Publicar perfil (visible para cualquiera con el enlace)</label>{form.is_public&&<label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> Confirmo que tengo autorización para publicar los datos y fotografías seleccionados.</label>}</div>
 <button className="button primary" disabled={busy}>{busy?'Guardando…':'Guardar perfil'}</button></form></section>}
 {qr&&<section className="panel qr-panel" ref={qrRef}><div className="section-top"><h2>QR de {qr.row.name}</h2><button className="button secondary" onClick={()=>setQr(null)}>Cerrar</button></div><img src={qr.png} alt={'Código QR de '+qr.row.name} width="220" height="220"/><p className="muted break">{qr.url}</p>{!qr.row.is_public&&<p className="alert">El perfil es privado. Publicalo antes de probar el QR.</p>}<div className="actions"><button className="button primary" onClick={()=>download(qr.png,'clickid-'+qr.row.id+'.png')}>Descargar PNG</button><button className="button secondary" onClick={()=>{const url=URL.createObjectURL(new Blob([qr.svg],{type:'image/svg+xml'}));download(url,'clickid-'+qr.row.id+'.svg');setTimeout(()=>URL.revokeObjectURL(url),1000)}}>Descargar SVG</button><a className="button secondary" href={qr.url} target="_blank" rel="noreferrer">Abrir perfil</a></div><p className="muted">Para imprimir medallitas definitivas, usá un dominio que controles y probá el escaneo.</p></section>}
 <section className="panel list-panel"><div className="section-top"><div><h2>{categoryFilter==='all'?'Todos los perfiles':categoryInfo(categoryFilter).plural}</h2><p className="muted">{visible.length} {visible.length===1?'perfil':'perfiles'}</p></div><div className="list-filters"><input className="search" aria-label="Buscar perfiles" placeholder="Buscar por nombre o localidad" value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label="Filtrar por estado" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="all">Todos los estados</option><option value="published">Publicados</option><option value="private">Privados</option><option value="lost">Perdidos</option></select></div></div>
 {loading?<p>Cargando perfiles…</p>:visible.length===0?<div className="empty center"><span className="empty-icon" aria-hidden="true">▦</span><h3>{rows.length?'Sin coincidencias':'Todavía no hay perfiles'}</h3><p>{rows.length?'Probá con otra categoría, estado o búsqueda.':operator?'Creá el primer perfil o generá un lote desde Stock de QR.':'Escaneá una identificación ClickID y activala con su código privado.'}</p>{operator&&<button className="button primary" disabled={busy} onClick={()=>open(null,newCategory)}>＋ Crear perfil</button>}</div>:<div className="profile-list">{visible.map(row=><article className="record" key={row.id}><div className="record-avatar">{categoryInfo(row.category).icon}</div><div className="record-info"><strong>{row.name}</strong><small>{[categoryInfo(row.category).label,row.city].filter(Boolean).join(' · ')}</small><div className="badges"><span className={'pill '+(row.is_public?'published':'')}>{row.is_public?'Publicado':'Privado'}</span>{row.lost&&<span className="pill lost">Perdido</span>}</div></div><div className="actions"><button disabled={busy} className="button secondary" onClick={()=>open(row)}>Editar</button>{operator?<button disabled={busy} className="button secondary" onClick={()=>showQR(row)}>QR</button>:row.is_public&&<a className="button secondary" href={'/p/'+row.id} target="_blank" rel="noreferrer">Ver ficha</a>}<button disabled={busy} className="button danger" onClick={()=>erase(row)}>Eliminar</button></div></article>)}</div>}
 </section></section>
}
