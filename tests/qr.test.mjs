import test from 'node:test'
import assert from 'node:assert/strict'
import QRCode from 'qrcode'
import {profileLink} from '../lib/shared.mjs'
test('genera QR PNG y SVG para URL persistente',async()=>{
 const url=profileLink('a1000000-0000-4000-8000-000000000001','https://huella.example')
 const options={errorCorrectionLevel:'H',margin:4}
 const size=QRCode.create(url,options).modules.size+8
 const scale=Math.ceil(1024/size)
 const png=await QRCode.toDataURL(url,{...options,scale})
 const svg=await QRCode.toString(url,{...options,type:'svg'})
 assert.ok(png.startsWith('data:image/png;base64,'))
 const width=Buffer.from(png.split(',')[1],'base64').readUInt32BE(16)
 assert.ok(width>=1024)
 assert.equal(width%size,0)
 assert.match(svg,/<svg/)
 assert.match(svg,/<path/)
 assert.equal(QRCode.create(url,options).errorCorrectionLevel.bit,2)
})
