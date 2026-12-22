(()=>{
const scene=document.querySelector('.scene'),motion=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=n=>Math.min(1,Math.max(0,n))
let pending=false
function position(){
 pending=false
 const r=scene.getBoundingClientRect()
 const p=motion.matches?1:clamp((innerHeight-r.top)/(Math.min(innerHeight*.71,r.height*.94)))
 const a=clamp((p-.43)/.52),c=a*a*(3-2*a)
 scene.style.setProperty('--zoom',1+.52*(1-p)**2)
 scene.style.setProperty('--card',c)
 scene.style.setProperty('--slide',((c-1)*(innerWidth>760?60:12))+'px')
 scene.style.setProperty('--lift',((1-c)*45)+'px')
}
function update(){if(!pending){pending=true;requestAnimationFrame(position)}}
addEventListener('scroll',update,{passive:true});addEventListener('resize',update);position()
const colors=['#057aab','#71bfd3','#2b508e']
function bead(target,i){
 const el=document.createElementNS('http://www.w3.org/2000/svg','circle')
 el.setAttribute('fill',colors[i]);document.getElementById(target).append(el);return el
}
const helix=Array.from({length:3},(_,i)=>Array.from({length:47},()=>bead('helix',i)))
const chain=Array.from({length:4},(_,j)=>Array.from({length:6},()=>bead('chains',j%2)))
function draw(t){
 helix.forEach((row,i)=>row.forEach((e,j)=>{
 const a=j*.29+i*2.0944+t*1.2,z=Math.cos(a)
 e.setAttribute('cx',9+j*4.83);e.setAttribute('cy',40+19*Math.sin(a));e.setAttribute('r',4+z);e.setAttribute('opacity',.7+.29*z)
 }))
 const a=clamp((t%5-1)/1.25)*clamp((5-t%5)/.8),p=a*a*(3-2*a)
 chain.forEach((row,i)=>row.forEach((e,j)=>{
 const k=i*6+j
 e.setAttribute('cx',28+k*8+(i-1.5)*13*p);e.setAttribute('r',4.5)
 e.setAttribute('cy',40+9*Math.sin(k*.57+t)+p*((i%2?1:-1)*13+Math.sin(i+t*2)*4))
 }))
}
let frame=0,seen=false,last=0
function run(t){if(t-last>40){draw(t*.001);last=t}frame=requestAnimationFrame(run)}
function start(){cancelAnimationFrame(frame);if(motion.matches)draw(3);else if(seen)frame=requestAnimationFrame(run);position()}
draw(3);motion.addEventListener('change',start)
new IntersectionObserver(([e])=>{seen=e.isIntersecting;start()}).observe(document.querySelector('.protein'))
})()
