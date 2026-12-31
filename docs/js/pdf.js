export async function save(sheet){
 const doc=await PDFLib.PDFDocument.create(),width=210*72/25.4,height=297*72/25.4
 const image=await doc.embedJpg(sheet.toDataURL('image/jpeg',.97))
 doc.addPage([width,height]).drawImage(image,{x:0,y:0,width,height})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([await doc.save()],{type:'application/pdf'}))
 link.download='map-envelope.pdf';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
