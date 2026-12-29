import {privateClient} from '../../../../lib/server'
import {isUUID} from '../../../../lib/shared.mjs'
export const dynamic='force-dynamic'
const headers={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'}
const missing=()=>new Response(null,{status:404,headers})
export async function GET(_request,{params}){
 const {id}=await params
 if(!isUUID(id)) return missing()
 try {
   const client=privateClient()
   // La función comprueba publicación y coincidencia con la carpeta del dueño.
   const {data:path,error}=await client.rpc('get_public_photo_path',{profile_id:id})
   if(error || typeof path!=='string'||!path) return missing()
   const {data:blob,error:downloadError}=await client.storage.from('profile-photos').download(path)
   if(downloadError||!blob||!['image/jpeg','image/png','image/webp'].includes(blob.type)||blob.size>5242880) return missing()
   return new Response(blob,{headers:{...headers,'Content-Type':blob.type}})
 }catch {return missing()}
}
