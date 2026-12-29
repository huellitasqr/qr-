export const isUUID = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
export const whatsappLink = (value,name) => {
  const digits = String(value || '').replace(/[^0-9]/g,'')
  return /^[1-9][0-9]{7,14}$/.test(digits) ? 'https://wa.me/'+digits+'?text='+encodeURIComponent('Hola, encontré el QR de '+name+'.') : null
}
export const phoneLink = value => {
  const raw=String(value || '').trim()
  return /^\+?[0-9 ()-]{7,25}$/.test(raw) ? 'tel:'+raw.replace(/[^+0-9]/g,'') : null
}
export function profileLink(id, base) {
  if (!isUUID(id)) throw new Error('ID inválido')
  const u=new URL(base)
  if (!['https:','http:'].includes(u.protocol) || u.username || u.password) throw new Error('Dominio inválido')
  return u.origin+'/p/'+id
}
export const allowedTypes = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}
export function validatePhoto(file) {
  if (!file || !Object.hasOwn(allowedTypes,file.type)) throw new Error('Elegí una imagen JPG, PNG o WEBP.')
  if (!file.size || file.size>5*1024*1024) throw new Error('La foto debe pesar entre 1 byte y 5 MB.')
  return allowedTypes[file.type]
}
export const emptyProfile={category:'mascota',name:'',species:'',breed:'',age:'',description:'',contact_name:'',phone:'',whatsapp:'',city:'',lost:false,is_public:false}
