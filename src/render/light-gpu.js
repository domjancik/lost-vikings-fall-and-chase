// Experimental native-pixel lighting. Use a single batch of overlays so
// Canvas2D still owns the exact sprite order, occlusion, masks and refraction.
// Last frame predicts *where* to shade, never which lights or colors to use.
// A prediction miss uses the existing synchronous path for the current draw.
const size=1024, capacity=2048, maxLights=16384, texels=2**21;
const shader=`
struct Job {
 box:vec4u, // atlas x,y,w,h
 data:vec4u, // source, first light, count, unused
 gain:vec4f,
}
struct Light { pos:vec4f, beam:vec4f }
@group(0) @binding(0) var<storage,read> jobs:array<Job>;
@group(0) @binding(1) var<storage,read> lights:array<Light>;
@group(0) @binding(2) var<storage,read> normals:array<vec2u>;
@group(0) @binding(3) var<storage,read> colors:array<u32>;
struct Out { @builtin(position) pos:vec4f, @location(0) @interpolate(flat) id:u32 }
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->Out{
 let uv=array<vec2u,6>(vec2u(0,0),vec2u(1,0),vec2u(0,1),vec2u(0,1),vec2u(1,0),vec2u(1,1));
 let b=jobs[i].box;
 let p=vec2f(b.xy+uv[v]*b.zw)/${size}.0;
 return Out(vec4f(p*vec2f(2,-2)+vec2f(-1,1),0,1),i);
}
@fragment fn fs(in:Out)->@location(0) vec4f{
 let j=jobs[in.id];
 let xy=vec2u(in.pos.xy)-j.box.xy;
 let n=normals[j.data.x+xy.x+xy.y*j.box.z];
 let zone=n.x>>24;
 if(zone==0u){discard;}
 let norm=vec3f(vec3u(n.x,n.x>>8,n.x>>16)&vec3u(255))-127.5;
 let fill=j.gain.y;
 let weight=select(select(fill,min(1.,1.7*fill),zone==2u),1.,zone==1u);
 var best=0.15;
 var tone=0u;
 for(var k=j.data.y;k<j.data.y+j.data.z;k++){
  let l=lights[k];
  let d=l.pos.xy-2.*vec2f(xy);
  let d2=dot(d,d);
  let fall=1.-d2*l.pos.z;
  let lum=dot(norm.xy,d)+norm.z*55.*fill;
  if(fall<=0.||lum<=0.){continue;}
  if(l.beam.y!=0.&& (d.x*l.beam.y>0.||abs(d.y-d.x*l.beam.z)>abs(d.x)*.36+14.)){continue;}
  let value=j.gain.x*weight*lum*l.pos.w*fall*fall/sqrt(d2+3025.);
  if(value>best){best=value;tone=u32(l.beam.x);}
 }
 if(best<=.15){discard;}
 let index=select(select(select(3u,2u,best<1.4),1u,best<.82),0u,best<.42);
 return unpack4x8unorm(colors[n.y+tone*2u+index]);
}`;

export async function openLightingGPU(status){
 const adapter=await navigator.gpu?.requestAdapter();
 if(!adapter||adapter.info?.isFallbackAdapter)throw Error('No hardware WebGPU adapter');
 status.adapter=[adapter.info?.vendor,adapter.info?.architecture].filter(Boolean).join(' ');
 const device=await adapter.requestDevice();
 const surface=document.createElement('canvas');
 surface.width=surface.height=size;
 const copy=document.createElement('canvas');
 copy.width=copy.height=size;
 // Crossing from the WebGPU canvas for every sprite overwhelms the gain.
 // Stage the occupied rows once, then draw all crops from that snapshot.
 const blit=copy.getContext('2d',{willReadFrequently:true});
 blit.globalCompositeOperation='copy';
 const ctx=surface.getContext('webgpu'),format=navigator.gpu.getPreferredCanvasFormat();
 ctx.configure({device,format,alphaMode:'premultiplied'});
 const module=device.createShaderModule({code:shader});
 const pipeline=await device.createRenderPipelineAsync({layout:'auto',
  vertex:{module,entryPoint:'vs'},fragment:{module,entryPoint:'fs',targets:[{format}]}
 });
 const jobData=new Uint32Array(capacity*12),gains=new Float32Array(jobData.buffer);
 const params=new Float32Array(maxLights*8);
 const store=bytes=>device.createBuffer({size:bytes,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});
 const jobs=store(jobData.byteLength),lights=store(params.byteLength),normals=store(texels*8);
 let palette,group,atlas,offset=0,cache=new WeakMap(),pending=new Map(),ready=new Map(),current;
 function stop(reason){status.active=false;status.error=String(reason);status.backend='canvas';current=null}
 device.lost.then(info=>stop(info.message||'Device lost'));
 device.addEventListener('uncapturederror',e=>stop(e.error.message));
 function reset(next){
  atlas=next;offset=0;cache=new WeakMap();pending.clear();ready.clear();
  const colors=Uint32Array.from(atlas.ramps,i=>i===255?0:atlas.colors[i]);
  palette?.destroy();palette=store(colors.byteLength);
  device.queue.writeBuffer(palette,0,colors);
  group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),
   entries:[jobs,lights,normals,palette].map((buffer,binding)=>({binding,resource:{buffer}}))});
 }
 function upload(frame,w,h){
  if(offset+w*h>texels)return null;
  const data=new Uint32Array(w*h*2);
  for(const {zone,list} of frame.blocks){
   for(let i=0;i<list.length;i+=6){
    const k=2*(list[i+1]*w+list[i]);
    data[k]=(list[i+2]+127.5)|((list[i+3]+127.5)<<8)|((list[i+4]+127.5)<<16)|(zone<<24);
    data[k+1]=list[i+5];
   }
  }
  device.queue.writeBuffer(normals,offset*8,data);
  const start=offset;offset+=w*h;cache.set(frame,start);return start;
 }
 function begin(next,points,settings){
  current=null;
  if(status.backend!=='webgpu'||!points?.length)return;
  if(next!==atlas)reset(next);
  current=points;
  ready.clear();
  let x=0,y=0,row=0,count=0,n=0;
  for(const [key,draw] of pending){
   const {w,h,ox,oy,source,hero}=draw;
   if(count>=capacity||n+points.length>maxLights)break;
   const first=n;
   for(const [lx,ly,r,power,tint,cone] of points){
    const sx=lx-ox,sy=ly-oy;
    const dx=Math.max(0,Math.abs(sx-w)-w),dy=Math.max(0,Math.abs(sy-h)-h);
    if(dx*dx+dy*dy>=r*r)continue;
    const a=n++*8;
    params[a]=sx-1;params[a+1]=sy-1;params[a+2]=1/(r*r);params[a+3]=power/127.5;
    params[a+4]=tint;params[a+5]=cone?.face||0;params[a+6]=cone?.aimSlope||0;
   }
   if(n===first)continue;
   if(x+w>size){x=0;y+=row;row=0}
   if(y+h>size)break;
   const j=count++*12;
   jobData[j]=x;jobData[j+1]=y;jobData[j+2]=w;jobData[j+3]=h;
   jobData[j+4]=source;jobData[j+5]=first;jobData[j+6]=n-first;
   gains[j+8]=settings.strength*.01*(hero?settings.heroes*.01:1);
   gains[j+9]=(hero?settings.heroFill:settings.fill)*.01;
   draw.x=x;draw.y=y;ready.set(key,draw);
   x+=w;row=Math.max(row,h);
  }
  pending.clear();
  if(!count)return;
  device.queue.writeBuffer(jobs,0,jobData,0,count*12);
  device.queue.writeBuffer(lights,0,params,0,n*8);
  const encoder=device.createCommandEncoder();
  const pass=encoder.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),
    clearValue:[0,0,0,0],loadOp:'clear',storeOp:'store'}]});
  pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.draw(6,count);pass.end();
  device.queue.submit([encoder.finish()]);
  blit.drawImage(surface,0,0,size,y+row,0,0,size,y+row);
  status.batches++;
 }
 function paint(c,frame,m,points,x,y,w,h){
  if(points!==current||m.a!==1||m.d!==1||m.b||m.c)return false;
  const source=cache.get(frame)??upload(frame,w,h);
  if(source===null)return false;
  const ox=m.e+x,oy=m.f+y,key=source+'@'+ox+','+oy;
  const hit=ready.get(key);
  pending.set(key,hit||{w,h,ox,oy,source,hero:frame.hero});
  if(!hit)return false;
  c.drawImage(copy,hit.x,hit.y,w,h,x,y,w*2,h*2);
  status.hits++;return true;
 }
 return {begin,paint,stop};
}

