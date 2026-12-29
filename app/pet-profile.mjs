// All new fields are stored on qr_profiles, protected by its existing owner RLS.
export const extraDefaults=Object.freeze({
 pet_sex:'',pet_birth_date:'',pet_color:'',pet_microchip:'',pet_neutered:'',pet_temperament:'',pet_vet_notes:'',
 contact_email:'',contact_neighborhood:'',contact_address:'',
 show_contact_name:true,show_phone:true,show_whatsapp:true,show_city:true,show_photo:true,
 show_email:false,show_neighborhood:false,show_address:false,show_microchip:false,show_vet_notes:false,
})
export const extraTextLimits=Object.freeze({
 pet_sex:20,pet_color:100,pet_microchip:60,pet_neutered:20,pet_temperament:250,pet_vet_notes:600,
 contact_email:254,contact_neighborhood:100,contact_address:200,
})
export function petFieldsFromRow(row={}){
 return Object.fromEntries(Object.entries(extraDefaults).map(([key,value])=>[key,row[key]??value]))
}
export function mailLink(value){
 const raw=String(value||'').trim()
 if(raw.length>254||!/^[-A-Za-z0-9._+%]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(raw))return null
 return 'mailto:'+encodeURIComponent(raw).replace('%40','@')
}
export function prepareExtraFields(form){
 const fields=petFieldsFromRow(form)
 for(const [key,max] of Object.entries(extraTextLimits)){
  if(typeof fields[key]!=='string')throw Error('Revisá los campos adicionales.')
  fields[key]=fields[key].trim()
  if(fields[key].length>max)throw Error('Uno de los campos adicionales supera su longitud máxima.')
 }
 for(const [key,val] of Object.entries(extraDefaults))if(typeof val==='boolean')fields[key]=fields[key]===true
 if(fields.contact_email&&!mailLink(fields.contact_email))throw Error('Revisá el correo electrónico de contacto.')
 if(!['','Macho','Hembra','No especificado'].includes(fields.pet_sex))throw Error('Revisá el sexo de la mascota.')
 if(!['','Sí','No','No sé'].includes(fields.pet_neutered))throw Error('Revisá la esterilización.')
 if(fields.pet_birth_date){
  const date=fields.pet_birth_date
  const parsed=new Date(date+'T00:00:00Z')
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(parsed.getTime())||parsed.toISOString().slice(0,10)!==date||date>new Date().toISOString().slice(0,10))throw Error('Revisá la fecha de nacimiento.')
 }else fields.pet_birth_date=null
 return fields
}
export const privacyControls=[
 ['show_contact_name','Nombre del contacto','contact_name'],
 ['show_phone','Teléfono','phone'],
 ['show_whatsapp','WhatsApp','whatsapp'],
 ['show_city','Localidad','city'],
 ['show_photo','Foto',null],
]
export const petPrivacyControls=[
 ['show_email','Correo electrónico','contact_email'],
 ['show_neighborhood','Barrio','contact_neighborhood'],
 ['show_address','Calle y número','contact_address'],
 ['show_microchip','Número de microchip','pet_microchip'],
 ['show_vet_notes','Información veterinaria','pet_vet_notes'],
]
export function extraPetPublicDetails(p={}){
 const date=typeof p.pet_birth_date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(p.pet_birth_date)?p.pet_birth_date.split('-').reverse().join('/'):''
 return [
  ['Sexo',p.pet_sex],['Fecha de nacimiento',date],['Color',p.pet_color],['Esterilización',p.pet_neutered],
  ['Carácter y comportamiento',p.pet_temperament],['Microchip',p.pet_microchip],['Información veterinaria',p.pet_vet_notes],
 ].filter(([,value])=>typeof value==='string'&&value.trim()).map(([label,value])=>({label,value}))
}
