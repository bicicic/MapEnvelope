// Position the tip at (x, y) in both the interactive map and the print canvas.
export function drawPin(c,x,y,index,height){
 c.save()
 c.translate(x,y)
 c.scale(height/40,height/40)
 c.beginPath()
 c.moveTo(0,-1)
 c.bezierCurveTo(-3,-8,-14,-16,-14,-25)
 c.arc(0,-25,14,Math.PI,2*Math.PI)
 c.bezierCurveTo(14,-16,3,-8,0,-1)
 c.closePath()
 c.fillStyle=index?'#be4e29':'#106259'
 c.fill()
 c.lineJoin='round'
 c.lineWidth=2
 c.strokeStyle='white'
 c.stroke()
 c.beginPath()
 c.arc(0,-25,5.5,0,2*Math.PI)
 c.fillStyle='white'
 c.fill()
 c.restore()
}
