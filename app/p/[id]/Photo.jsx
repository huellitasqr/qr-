'use client'
import {useState} from 'react'
export default function Photo({id,name}){const [failed,setFailed]=useState(false);return <div className="profile-image"><span aria-hidden="true">🐾</span>{!failed&&<img alt={'Foto de '+name} src={'/api/photo/'+id} onError={()=>setFailed(true)}/>}</div>}
