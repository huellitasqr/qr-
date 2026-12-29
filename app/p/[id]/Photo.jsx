'use client'
import {useState} from 'react'
export default function Photo({id,name,category}){const [failed,setFailed]=useState(false);return <div className="profile-image"><span aria-hidden="true">{category==='mascota'?'🐾':'▦'}</span>{!failed&&<img alt={'Foto de '+name} src={'/api/photo/'+id} onError={()=>setFailed(true)}/>}</div>}
