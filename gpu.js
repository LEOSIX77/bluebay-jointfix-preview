(async()=>{
const canvas=$('canvas'),stage=$('.pets'),fallback=$('.fallback')
if(reduce||!navigator.gpu)return
const adapter=await navigator.gpu.requestAdapter()
if(!adapter)return
const device=await adapter.requestDevice(),ctx=canvas.getContext('webgpu'),format=navigator.gpu.getPreferredCanvasFormat()
ctx.configure({device,format,alphaMode:'premultiplied'})
const module=device.createShaderModule({code:`
struct Out{@builtin(position) p:vec4f,@location(0) c:vec4f,@location(1) uv:vec2f}
@group(0) @binding(0) var<uniform> u:vec4f;
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->Out{
let corners=array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(-1,1),vec2f(-1,1),vec2f(1,-1),vec2f(1,1));
let a=f32(i%110u)/109.*2.-1.;
let b=f32(i/110u)/65.;
let z=1.35-b*.74;
let x=(a*1.18+u.y*.06*b)/z;
let y=(.62-b*1.42+.13*sin(a*4.+u.x*.6+b*5.)+.08*cos(b*6.+a*3.-u.x*.45)+u.z*.08*b)/z;
let k=exp(-50.*pow(abs(x-1.6*sin(u.x*.38)),2.));
let r=(.0026+.003*k)/z;
var o:Out;
o.uv=corners[v];
o.p=vec4f(vec2f(x,y)+corners[v]*vec2f(r,r*u.w),0,1);
let alpha=(.115+.29*k)*sin(b*3.14159);
o.c=vec4f(vec3f(.0,.53,.78)*alpha,alpha);
return o;}
@fragment fn fs(o:Out)->@location(0) vec4f{return o.c*(1.-smoothstep(.38,1.,length(o.uv)));}`})
const pipeline=await device.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'vs'},fragment:{module,entryPoint:'fs',targets:[{format}]}})
const buf=device.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}), group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:buf}}]})
let x=0,y=0,active=false,prev=0,lost=false
stage.addEventListener('pointermove',e=>{let r=stage.getBoundingClientRect();x=(e.clientX-r.left)/r.width-.5;y=.5-(e.clientY-r.top)/r.height})
new ResizeObserver(()=>{canvas.width=Math.round(canvas.clientWidth*1.5);canvas.height=Math.round(canvas.clientHeight*1.5)}).observe(stage)
function render(t){if(!active||lost)return;if(t-prev>32){prev=t;device.queue.writeBuffer(buf,0,new Float32Array([t/1000,x,y,canvas.width/canvas.height]));let enc=device.createCommandEncoder(),p=enc.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),loadOp:'clear',clearValue:[0,0,0,0],storeOp:'store'}]});p.setPipeline(pipeline);p.setBindGroup(0,group);p.draw(6,7260);p.end();device.queue.submit([enc.finish()]);fallback.hidden=true;canvas.dataset.ready='true'}requestAnimationFrame(render)}
device.lost.then(()=>{lost=true;fallback.hidden=false})
new IntersectionObserver(([e])=>{if(e.isIntersecting&&!active){active=true;requestAnimationFrame(render)}else if(!e.isIntersecting)active=false}).observe(stage)
})().catch(console.warn)
