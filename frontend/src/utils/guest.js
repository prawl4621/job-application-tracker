import examples from "./examples.json"

const key = "applyflow.guest.v1"
function samples(){
  return examples.map(([company_name, role_title, status, days, notes], index)=>{
    const date=new Date()
    date.setDate(date.getDate()-days)
    return { id:index+1, company_name, role_title, status, notes, job_link:"", date_applied:date.toLocaleDateString("sv-SE") }
  })
}

export function guestRequest(path,method,body) {
  const rows = JSON.parse(localStorage.getItem(key)) ?? samples()
  const id = Number(path.split("/")[2])
  if(method==="GET"){
    if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(rows))
    return rows
  }
  if(method==="POST"){
    const next = Math.max(0,...rows.map(item=>item.id))+1
    rows.push({...body,id:next})
    localStorage.setItem(key,JSON.stringify(rows))
    return {id:next}
  }
  const index = rows.findIndex(item=>item.id===id)
  if(index<0) throw Error("This application has changed. Refresh and try again.")
  if(method==="DELETE") rows.splice(index,1)
  else if(method==="PUT") rows[index]={...body,id}
  else throw Error("Unknown action")
  localStorage.setItem(key,JSON.stringify(rows))
  return {id}
}
