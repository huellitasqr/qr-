'use client'
import {useState} from 'react'
import {categoryInfo} from '../../profile-categories.mjs'
export default function Photo({id,name,category}){const [failed,setFailed]=useState(false);return <div className="profile-image"><span aria-hidden="true">{categoryInfo(category).icon}</span>{!failed&&<img alt={'Foto de '+name} src={'/api/photo/'+id} onError={()=>setFailed(true)}/>}</div>}
