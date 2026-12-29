import test from 'node:test'
import assert from 'node:assert/strict'
import {isUUID,profileLink,whatsappLink,phoneLink,validatePhoto} from '../lib/shared.mjs'
const id='a1000000-0000-4000-8000-000000000001'
test('UUID válido y rutas no manipulables',()=>{assert.equal(isUUID(id),true);assert.equal(isUUID('../admin'),false);assert.throws(()=>profileLink('../admin','https://example.com'))})
test('QR conserva una ruta canónica',()=>{assert.equal(profileLink(id,'https://huella.example/a'), 'https://huella.example/p/'+id);assert.throws(()=>profileLink(id,'javascript:alert(1)'))})
test('WhatsApp utiliza solo destinatario numérico',()=>{assert.match(whatsappLink('+54 9 2262 123456','Rocky'),/^https:\/\/wa.me\/5492262123456\?text=/);assert.equal(whatsappLink('abc','Iris'),null)})
test('Teléfono no admite protocolos arbitrarios',()=>{assert.equal(phoneLink('+54 2262 123456'),'tel:+542262123456');assert.equal(phoneLink('javascript:alert(1)'),null)})
test('Fotos limitadas por tipo y tamaño',()=>{assert.equal(validatePhoto({type:'image/png',size:100}),'png');assert.throws(()=>validatePhoto({type:'image/svg+xml',size:100}));assert.throws(()=>validatePhoto({type:'image/jpeg',size:5*1024*1024+1}));assert.throws(()=>validatePhoto({type:'toString',size:2}))})
