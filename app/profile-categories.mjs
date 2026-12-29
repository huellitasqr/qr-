// Presentation only: existing qr_profiles columns and category values are unchanged.
const common = {
  mascot: false,
  nameLabel: 'Nombre del perfil',
  fields: [
    {key:'species',label:'Tipo',max:60,placeholder:'Tipo de identificación'},
    {key:'breed',label:'Marca o referencia',max:80,placeholder:'Referencia opcional'},
    {key:'age',label:'Antigüedad',max:40,placeholder:'Opcional'},
  ],
  descriptionHint: 'Añadí información útil para reconocerlo. No incluyas datos sensibles.',
  lostLabel:'Identificación no localizada',
}
export const categories = Object.freeze({
  mascota: {
    ...common, label:'Mascota', plural:'Mascotas', icon:'🐾', mascot:true,
    nameLabel:'Nombre de la mascota',
    fields:[
      {key:'species',label:'Especie',max:60,placeholder:'Ej. perro, gato'},
      {key:'breed',label:'Raza',max:80,placeholder:'Ej. mestizo'},
      {key:'age',label:'Edad',max:40,placeholder:'Ej. 3 años'},
    ],
    descriptionHint:'Color, tamaño, rasgos distintivos y cómo reconocer a tu mascota.',
    lostLabel:'Mascota perdida',
    lostAction:'Marcar como perdida',
  },
  equipaje: {
    ...common,label:'Equipaje',plural:'Equipajes',icon:'🧳',nameLabel:'Nombre del equipaje',
    fields:[
      {key:'species',label:'Tipo de equipaje',max:60,placeholder:'Ej. valija, mochila, bolso'},
      {key:'breed',label:'Marca o modelo',max:80,placeholder:'Ej. marca o referencia'},
      {key:'age',label:'Antigüedad',max:40,placeholder:'Opcional'},
    ],
    descriptionHint:'Color, tamaño y detalles distintivos del equipaje. No incluyas números de pasaporte, itinerarios, domicilio ni códigos de reserva.',
    lostLabel:'Equipaje perdido',
    lostAction:'Marcar como perdido',
  },
  objeto: {
    ...common,label:'Objeto personal',plural:'Objetos personales',icon:'🔑',nameLabel:'Nombre del objeto',
    fields:[
      {key:'species',label:'Tipo de objeto',max:60,placeholder:'Ej. llaves, mochila, botella'},
      {key:'breed',label:'Marca o referencia',max:80,placeholder:'Ej. marca o modelo'},
      {key:'age',label:'Antigüedad',max:40,placeholder:'Opcional'},
    ],
    descriptionHint:'Color, tamaño o señales distintivas. No publiques números de serie sensibles, direcciones ni claves.',
    lostLabel:'Objeto perdido',
    lostAction:'Marcar como perdido',
  },
  otro: {
    ...common,label:'QR personalizado',plural:'QR personalizados',icon:'▦',
    descriptionHint:'Información de identificación que quieras compartir. No incluyas datos personales sensibles.',
    lostAction:'Marcar como perdido',
  },
})
export const categoryEntries = Object.entries(categories)
export function isCategory(value){return typeof value==='string' && Object.hasOwn(categories,value)}
export function categoryInfo(value){return isCategory(value)?categories[value]:{...common,label:'Perfil',plural:'Otros perfiles',icon:'▦',lostAction:'Marcar como perdido'}}
export function profileDetails(profile){
  return categoryInfo(profile.category).fields.filter(f=>typeof profile[f.key]==='string' && profile[f.key].trim()).map(f=>({label:f.label,value:profile[f.key]}))
}
export function filterProfiles(rows,{category='all',status='all',search=''}={}){
  const query=String(search).trim().toLocaleLowerCase('es')
  return rows.filter(p=>(category==='all'||p.category===category)
    && (status==='all'||(status==='published'&&p.is_public)||(status==='private'&&!p.is_public)||(status==='lost'&&p.lost))
    && (!query||[p.name,p.category,categoryInfo(p.category).label,p.contact_name,p.city,p.species,p.breed].some(v=>String(v||'').toLocaleLowerCase('es').includes(query))))
}
