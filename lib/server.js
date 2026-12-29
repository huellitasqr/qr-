import 'server-only'
import {createClient} from '@supabase/supabase-js'
const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}
export function publicClient(){
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,options)
}
export function privateClient(){
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY,options)
}
