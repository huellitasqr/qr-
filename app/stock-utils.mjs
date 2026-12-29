import {isUUID,profileLink} from '../lib/shared.mjs'
export const stockBase='https://clickid.com.ar'
export function stockLink(id,base){if(base!==stockBase)throw Error('Configurá el dominio definitivo antes de generar QR.');return profileLink(id,base)}
export function formatCode(code){if(!/^[A-F0-9]{32}$/.test(code))throw Error('Código inválido');return code.match(/.{8}/g).join('-')}
export function batchCSV(rows,base){return ['id,lote,categoria,url,codigo_privado',...rows.map(r=>[r.tag_id,r.batch_id,r.category,stockLink(r.tag_id,base),formatCode(r.activation_code)].join(','))].join('\r\n')}
export function shortId(id){return isUUID(id)?id.slice(0,8).toUpperCase():''}
