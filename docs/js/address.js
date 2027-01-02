export function searchText(value){
 return value.replace(/[\r\n]/g,'').trim()
}

export function addressLines(value){
 const lines=[]
 for(const line of value.trim().split(/\r\n?|\n/)){
  const chars=Array.from(line)
  for(let i=0;i<chars.length||i===0;i+=22)lines.push(chars.slice(i,i+22).join(''))
 }
 return lines
}
