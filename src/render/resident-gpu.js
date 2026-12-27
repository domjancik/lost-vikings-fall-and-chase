/**
 * Native room pass. Texture and normal addresses survive camera changes.
 * The game still composites actors and HUD with Canvas after this pass.
 */
import {uploadPixels,rasterKey} from './native-upload.js';
const stride=36,capacity=4096;
const program=lighting=>`
${lighting}
struct Sprite {
 rect:vec4f, // screen origin, native source dimensions
 basis:vec4f, // signed orthogonal native axes
 clipBox:vec4f,
 gain:vec4f, // gain, fill, viewport
 data:vec4u, // normal offset, first light, count, kind
 source:vec4f, // texture origin, opacity, packed fill (as u32)
 pivot:vec4f, // output and source pivots
 turn:vec4f, // cosine, sine, normal image dimensions
 world:vec4f, // transport the beam test back to world space
}
@group(0) @binding(0) var<storage,read> sprites:array<Sprite>;
@group(0) @binding(4) var atlas:texture_2d<f32>;
@group(0) @binding(5) var snapshot:texture_2d<f32>;
struct Out { @builtin(position) pos:vec4f, @location(0) @interpolate(flat) id:u32 }
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->Out{
 let corners=array<vec2f,6>(vec2f(0,0),vec2f(1,0),vec2f(0,1),vec2f(0,1),vec2f(1,0),vec2f(1,1));
 let j=sprites[i];
 let p=corners[v]*j.rect.zw;
 let s=j.rect.xy+j.basis.xy*p.x+j.basis.zw*p.y;
 return Out(vec4f(s/j.gain.zw*vec2f(2,-2)+vec2f(-1,1),0,1),i);
}
@fragment fn fs(in:Out)->@location(0) vec4f{
 let j=sprites[in.id];
 if(any(in.pos.xy<j.clipBox.xy)||any(in.pos.xy>=j.clipBox.zw)){discard;}
 let d=in.pos.xy-j.rect.xy;
 let p=floor(vec2f(dot(d,j.basis.xy),dot(d,j.basis.zw)));
 let texel=vec2i(p+j.source.xy);
 if(j.data.w==1u){return vec4f(unpack4x8unorm(u32(j.source.w)).rgb,1.);}
 if(j.data.w==2u){return textureLoad(snapshot,texel,0);}
 let base=textureLoad(atlas,texel,0);
 if(j.data.z==0u){return base*j.source.z;}
 var xy=p;
 if(j.data.w==3u){
  // Apply the inverse pose on the integer lattice, not a filtered UV.
  // Post-mask alpha retains fixed fan housings and cropped wheel rims.
  if(base.a!=1.){return base;}
  let a=p-j.pivot.xy;
  xy=floor(j.pivot.zw+vec2f(dot(a,j.turn.xy),dot(a,vec2f(-j.turn.y,j.turn.x)))+.5);
 }
 if(any(xy<vec2f(0))||any(xy>=j.turn.zw)){return base;}
 let n=normals[j.data.x+u32(xy.x)+u32(xy.y)*u32(j.turn.z)];
 let c=shade(n,vec2u(xy),j.gain.xy,j.data.y,j.data.z,j.world);
 return select(base,c,c.a>0.);
}`;

function shelf(top,bottom){
 let x=0,y=top,line=0;
 return (w,h)=>{
  if(w>4096)return;
  if(x+w>4096){x=0;y+=line;line=0}
  if(y+h>bottom)return;
  const at=[x,y];x+=w;line=Math.max(line,h);return at;
 };
}

export async function createResidentRenderer(device,format,status,lighting,lights,params,normalAddress,stop){
 const module=device.createShaderModule({code:program(lighting)});
 const over={srcFactor:'one',dstFactor:'one-minus-src-alpha',operation:'add'};
 const pipeline=await device.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'vs'},
  fragment:{module,entryPoint:'fs',targets:[{format,blend:{color:over,alpha:over}}]}});
 const surface=document.createElement('canvas'),context=surface.getContext('webgpu');
 context.configure({device,format,alphaMode:'premultiplied',usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_SRC});
 const data=new Float32Array(capacity*stride),ids=new Uint32Array(data.buffer);
 const jobs=device.createBuffer({size:data.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});
 let atlas,snapshot,cache,tiles,tileSpace,permanent,temporary,group,buffers,settings,proxy;
 let count,n,prev,passes;
 const inc=(key,n=1)=>status[key]=(status[key]||0)+n;
 function release(){
  atlas?.destroy();snapshot?.destroy();atlas=snapshot=cache=tiles=group=buffers=null;
  surface.width=surface.height=1;status.residentBytes=0;
 }
 function reset(normals,palette){
  cache=new WeakMap();permanent=shelf(0,1536);
  tiles=new Map();tileSpace=shelf(1536,1728);
  atlas=device.createTexture({size:[4096,2048],format:'rgba8unorm',
   usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT});
  buffers=[jobs,lights,normals,palette];status.residentBytes=4096*2048*4;
 }
 function resize(width,height){
  if(group&&surface.width===width&&surface.height===height)return;
  surface.width=width;surface.height=height;
  snapshot?.destroy();
  snapshot=device.createTexture({size:[width,height],format,usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING});
  group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[
   ...buffers.map((buffer,binding)=>({binding,resource:{buffer}})),
   {binding:4,resource:atlas.createView()},{binding:5,resource:snapshot.createView()}]});
 }
 function begin(value){settings=value}
 function restart(){
  count=n=0;prev=null;passes=[];temporary=shelf(1728,2048);
 }
 function address(image){
  const immutable=!!image.naturalWidth;
  const hit=cache.get(image);
  if(hit)return hit;
  // Scratch canvases can change between two calls in the same frame.
  const w=image.width,h=image.height;
  // A phase can be regenerated after eviction from the CPU frame cache.
  // Cache only named, immutable scenery texels in a bounded atlas partition.
  const key=rasterKey(image);
  if(key&&tiles.has(key))return tiles.get(key);
  const tile=key&&tileSpace(w,h);
  const origin=tile||(immutable&&permanent(w,h))||temporary(w,h);
  if(!origin)return;
  const pixels=immutable?null:uploadPixels(image);
  if(pixels){
   device.queue.writeTexture({texture:atlas,origin},pixels,{bytesPerRow:w*4},[w,h]);
   inc('directUploads');
  }else device.queue.copyExternalImageToTexture({source:image},{texture:atlas,origin,premultipliedAlpha:true},[w,h]);
  inc('residentUploads');
  if(tile)tiles.set(key,tile);
  if(immutable&&origin[1]<1536)cache.set(image,origin);
  return origin;
 }
 function submit(ctx){
  if(!count)return;
  device.queue.writeBuffer(jobs,0,data,0,count*stride);
  if(n)device.queue.writeBuffer(lights,0,params,0,n*8);
  const encoder=device.createCommandEncoder(),target=context.getCurrentTexture(),view=target.createView();
  let first=0;
  for(const end of [...passes,count]){
   if(first)encoder.copyTextureToTexture({texture:target},{texture:snapshot},[surface.width,surface.height]);
   const pass=encoder.beginRenderPass({colorAttachments:[{view,clearValue:[0,0,0,0],loadOp:first?'load':'clear',storeOp:'store'}]});
   pass.setPipeline(pipeline);pass.setBindGroup(0,group);
   pass.draw(6,end-first,0,first);pass.end();first=end;
  }
  device.queue.submit([encoder.finish()]);
  ctx.save();
  try{
   ctx.resetTransform();ctx.globalAlpha=1;ctx.filter='none';ctx.globalCompositeOperation='source-over';
   ctx.drawImage(surface,0,0);
  }finally{ctx.restore()}
  inc('residentFlushes');inc('batches',passes.length+1);
  restart();
 }
 function shade(ctx,frame,m,nearby,x,y,w,h,rotation){
  if(ctx!==proxy||!prev||n+nearby.length>params.length/8)return false;
  if(rotation){
   if(prev.x!==rotation.x||prev.y!==rotation.y||prev.w!==rotation.width||prev.h!==rotation.height)return false;
  }else if(prev.x!==x||prev.y!==y||prev.w!==w||prev.h<h)return false;
  let source;
  try{source=normalAddress(frame,w,h)}catch(e){stop(e);return false}
  if(source===null)return false;
  const j=prev.index;
  data[j+12]=settings.strength*.01*(frame.hero?settings.heroes*.01:1);
  data[j+13]=(frame.hero?settings.heroFill:settings.fill)*.01;
  ids[j+16]=source;ids[j+17]=n;ids[j+18]=nearby.length;
  data[j+30]=w;data[j+31]=h;
  data.set([m.a,m.b,m.c,m.d],j+32);
  if(rotation){
   const {cx,cy,px,py,degrees}=rotation,a=degrees*Math.PI/180;
   ids[j+19]=3;data.set([cx,cy,px,py,Math.cos(a),Math.sin(a)],j+24);
   inc('residentRotations');
  }
  for(const l of nearby){
   const q=n++*8;
   params[q]=l.x;params[q+1]=l.y;params[q+2]=l.falloff;params[q+3]=l.power;
   params[q+4]=l.tint;params[q+5]=l.cone?.face||0;params[q+6]=l.cone?.aimSlope||0;
  }
  inc('hits');inc('jobs');prev=null;return true;
 }
 function scene(ctx,draw){
  const {width,height}=ctx.canvas;
  try{resize(width,height)}catch(e){stop(e);return draw(ctx)}
  restart();
  let clip=[0,0,width,height],path=null,complete=true;
  const stack=[];
  // Only GPU operations trigger a replay. Exceptions in the room's own draw
  // code must still propagate to the caller.
  const retry=Symbol('retry');
  function flush(){
   try{submit(ctx)}catch(e){stop(e);throw retry}
   complete=false;
  }
  function fallback(method,args){
   const background=complete&&!count&&method==='fillRect';
   flush();
   if(background)complete=true;
   ctx.save();
   try{
    const t=ctx.getTransform();
    const box=new Path2D();
    box.rect(clip[0],clip[1],clip[2]-clip[0],clip[3]-clip[1]);
    ctx.resetTransform();ctx.clip(box);ctx.setTransform(t);
    return ctx[method](...args);
   }finally{ctx.restore()}
  }
  function append(x,y,w,h,t,kind,u,v,color=0){
   const i=count++*stride;
   data.set([Math.round(t.a*x+t.c*y+t.e),Math.round(t.b*x+t.d*y+t.f),w,h,
    Math.round(t.a*2),Math.round(t.b*2),Math.round(t.c*2),Math.round(t.d*2)],i);
   data.set(clip,i+8);
   data[i+14]=width;data[i+15]=height;
   ids[i+18]=0;ids[i+19]=kind;
   data.set([u,v,ctx.globalAlpha,color],i+20);
   return i;
  }
  function paint(image,u,v,w,h,x,y,dw,dh){
   prev=null;
   const t=ctx.getTransform(),left=t.a*x+t.c*y+t.e,top=t.b*x+t.d*y+t.f;
   const right=left+t.a*dw+t.c*dh,bottom=top+t.b*dw+t.d*dh;
   if((Math.abs(t.a)<1e-6||Math.abs(t.b)<1e-6)&&
     (Math.max(left,right)<=clip[0]||Math.min(left,right)>=clip[2]||
      Math.max(top,bottom)<=clip[1]||Math.min(top,bottom)>=clip[3]))return true;
   const integral=z=>Math.abs(z-Math.round(z))<.00001;
   if(!integral(left)||!integral(top)||!integral(w)||!integral(h)||w<=0||h<=0||
    !integral(t.a*2)||!integral(t.b*2)||!integral(t.c*2)||!integral(t.d*2)||
    Math.abs(Math.abs(t.a)+Math.abs(t.b)-.5)>.00001||Math.abs(Math.abs(t.c)+Math.abs(t.d)-.5)>.00001||
    ctx.filter!=='none'||ctx.globalAlpha!==1||ctx.globalCompositeOperation!=='source-over'||dw!==2*w||dh!==2*h)return false;
   if(count>=capacity)flush();
   if(!image){
    const color=ctx.fillStyle;
    if(ctx.globalAlpha!==1||typeof color!=='string'||color.length!==7||color[0]!=='#')return false;
    const rgb=parseInt(color.slice(1),16);
    append(x,y,w,h,t,1,0,0,(rgb>>>16)|(rgb&65280)|((rgb&255)<<16));return true;
   }
   if(!Number.isInteger(u)||!Number.isInteger(v)||u<0||v<0||u+w>image.width||v+h>image.height)return false;
   let at;
   try{at=address(image)}catch(e){stop(e);throw retry}
   if(!at)return false;
   const index=append(x,y,w,h,t,0,at[0]+u,at[1]+v);
   prev={index,x,y,w,h};inc('residentSprites');return true;
  }
  const api={
   flushSprites:flush,
   refract(bands){
    if(!complete||!count||count+bands.length>capacity){flush();return false}
    if(!bands.length)return true;
    const t=ctx.getTransform();
    passes.push(count);prev=null;
    for(const b of bands){
     append(b.x,b.y,b.w/2,b.h/2,t,2,b.sourceX*t.a+t.e,b.y*t.d+t.f);
    }
    inc('residentStrips',bands.length);return true;
   },
   save(){ctx.save();stack.push(clip)},
   restore(){if(stack.length)clip=stack.pop();ctx.restore()},
   beginPath(){path=null;ctx.beginPath()},
   rect(x,y,w,h){
    const t=ctx.getTransform();
    const a=x*t.a+t.e,b=y*t.d+t.f;
    path=path!==null||t.b||t.c||t.a<=0||t.d<=0?false:[a,b,a+w*t.a,b+h*t.d];
    ctx.rect(x,y,w,h);
   },
   clip(...args){
    if(path&&path.every(Number.isInteger)&&!args.length){
     clip=[Math.max(clip[0],path[0]),Math.max(clip[1],path[1]),Math.min(clip[2],path[2]),Math.min(clip[3],path[3])];
    }else{flush();ctx.clip(...args);stack.nativeDepth=stack.length}
   },
   drawImage(image,...args){
    if(args.length===2)args.push(image.width,image.height);
    const crop=args.length===8?args:[0,0,image.width,image.height,...args];
    if(!paint(image,...crop))fallback('drawImage',[image,...args]);
   },
   fillRect(x,y,w,h){if(!paint(null,0,0,w/2,h/2,x,y,w,h))fallback('fillRect',[x,y,w,h])}
  };
  const methods=new Map();
  proxy=new Proxy(ctx,{
   get(target,key){
    if(key==='restore'&&stack.nativeDepth===stack.length)return ()=>{
     flush();delete stack.nativeDepth;api.restore();
    };
    if(Object.hasOwn(api,key))return api[key];
    if(methods.has(key))return methods.get(key);
    const value=target[key];
    if(typeof value!=='function')return value;
    const fn=['fill','stroke','strokeRect','clearRect','fillText','strokeText','putImageData','getImageData'].includes(key)
      ?(...args)=>fallback(key,args):value.bind(target);
    methods.set(key,fn);return fn;
   },
   set(target,key,value){target[key]=value;return true}
  });
  ctx.save();
  try{
   const result=draw(proxy);flush();return result;
  }catch(e){
   if(e!==retry)throw e;
  }finally{
   while(stack.length){stack.pop();ctx.restore()}
   ctx.restore();
   proxy=prev=null;
  }
  return draw(ctx);
 }
 return {reset,begin,release,scene,shade};
}
