import test from 'node:test'
import assert from 'node:assert/strict'
import {categoryEntries,categoryInfo,isCategory,profileDetails,filterProfiles} from '../app/profile-categories.mjs'
import {emptyProfile,profileLink} from '../lib/shared.mjs'
const profiles=[
 {id:'a1000000-0000-4000-8000-000000000001',category:'mascota',name:'Wanda',species:'Perro',breed:'Mestiza',age:'4 años',city:'Necochea',is_public:true,lost:false},
 {id:'a1000000-0000-4000-8000-000000000002',category:'equipaje',name:'Valija',species:'Valija',breed:'Marca A',age:'',city:'Buenos Aires',is_public:false,lost:true},
 {id:'a1000000-0000-4000-8000-000000000003',category:'objeto',name:'Llaves',city:'Necochea',is_public:true,lost:true}
]
test('Se mantienen sólo las cuatro categorías y las columnas existentes',()=>{
 assert.deepEqual(categoryEntries.map(([k])=>k).sort(),['equipaje','mascota','objeto','otro'])
 for(const [,info] of categoryEntries)for(const {key} of info.fields)assert.ok(Object.hasOwn(emptyProfile,key))
 for(const k of ['salud','adultos','comercio','__proto__','toString'])assert.equal(isCategory(k),false)
})
test('Campos de mascotas existentes conservan etiquetas y valores',()=>{
 assert.deepEqual(profileDetails(profiles[0]),[{label:'Especie',value:'Perro'},{label:'Raza',value:'Mestiza'},{label:'Edad',value:'4 años'}])
})
test('Datos de equipaje mantienen sus valores y omiten campos vacíos',()=>{
 assert.deepEqual(profileDetails(profiles[1]),[{label:'Tipo de equipaje',value:'Valija'},{label:'Marca o modelo',value:'Marca A'}])
})
test('Los filtros combinan categoría, estado y búsqueda',()=>{
 assert.equal(filterProfiles(profiles).length,3)
 assert.deepEqual(filterProfiles(profiles,{category:'mascota',status:'published',search:'NECOCHEA'}),[profiles[0]])
 assert.deepEqual(filterProfiles(profiles,{status:'private'}),[profiles[1]])
 assert.deepEqual(filterProfiles(profiles,{status:'lost'}),profiles.slice(1))
 assert.equal(filterProfiles(profiles,{category:'equipaje',status:'published'}).length,0)
})
test('Categoría histórica desconocida tiene presentación segura',()=>{assert.equal(categoryInfo('otro-antiguo').label,'Perfil')})
test('Los perfiles conservan su URL original independientemente de la categoría',()=>{
 for(const p of profiles)assert.equal(profileLink(p.id,'https://huellasqr.vercel.app'),'https://huellasqr.vercel.app/p/'+p.id)
})
