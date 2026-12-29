// GitHub credentials live only in the current sync call. Never log server responses.
const remoteBook=(()=>{
 const repo='klkjjhjkhjhg/android-graphics-notes'
 const api='https://api.github.com/repos/'+repo
 const file='/contents/records.json'
 function valid(records,ids){
   if(!records||typeof records!=='object'||Array.isArray(records))return false
   return Object.entries(records).every(([key,row])=>{
     if(!row||!Number.isSafeInteger(row.time))return false
     const v=row.value
     if(key==='resume@course')return typeof v==='string'&&/^[A-IT]\d{2}\/(15|30)\/[0-3]$/.test(v)&&ids.includes(v.slice(0,3))
     if(key==='resume@theory')return /^[1-8]\/(15|30)\/[0-3]$/.test(v)&&typeof v==='string'
     if(key==='resume@chapter'||key==='resume@study')return ids.includes(v)&&v.startsWith('m')
     const [id,field]=key.split('@')
     if(!ids.includes(id)||key!==id+'@'+field)return false
     if(field==='status')return [0,1,2,3,4].includes(v)
     return field==='note'&&v&&[0,1,2,3,4].every(i=>typeof v[i]==='string')&&Array.isArray(v.annotations)&&v.annotations.every(a=>typeof a?.body==='string'&&(typeof a.ref==='string'||typeof a.quote==='string'))
   })
 }
 function combine(base,local,remote,choose){
   const result={...remote}
   const equal=(x,y)=>JSON.stringify(x?.value)===JSON.stringify(y?.value)
   for(const k of new Set([...Object.keys(base),...Object.keys(local),...Object.keys(remote)])){
     const a=local[k],b=remote[k]
     if(!a||equal(a,base[k])||equal(a,b))continue
     if(equal(b,base[k])||choose(k,a,b))result[k]=a
   }
   return result
 }
 async function sync(token,db,ids,choose){
   if(!token.startsWith('github_pat_'))throw Error('请使用仅授权笔记仓库的细粒度令牌。')
   const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}
   async function request(path,body){
     const options={headers,cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'}
     if(body)Object.assign(options,{method:'PUT',body:JSON.stringify(body),headers:{...headers,'Content-Type':'application/json'}})
     const response=await fetch(api+path,options)
     if(!response.ok)throw Error(response.status===409?'同步时远端已更新，请重新同步。':'GitHub 请求未完成（'+response.status+'），请检查网络、令牌权限和有效期。')
     return response.json()
   }
   const info=await request('')
   if(info.private!==true||info.visibility!=='private'||info.full_name!==repo)throw Error('未能确认目标为指定的私有仓库，已停止。')
   const blob=await request(file)
   if(blob.encoding!=='base64'||!blob.sha)throw Error('无法读取记录文件。')
   const remote=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(blob.content),c=>c.charCodeAt(0))))
   if(remote.schema!==1||!valid(remote.records,ids)||!valid(db.records,ids))throw Error('记录格式不兼容，已停止。')
   const records=combine(db.base,db.records,remote.records,choose)
   if(JSON.stringify(records)!==JSON.stringify(remote.records)){
     const bytes=new TextEncoder().encode(JSON.stringify({schema:1,records}))
     if(bytes.length>950000)throw Error('记录超过同步容量，已停止。')
     const content=btoa(Array.from(bytes,x=>String.fromCharCode(x)).join(''))
     await request(file,{message:'同步课程记录',content,sha:blob.sha})
   }
   return records
 }
 return {sync}
})()
