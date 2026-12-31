// Keep the native painter and the dialogue layer independent. Present directly
// to the compositor without reading the world back through the CPU.
export function presenter(canvas,screen){
 const params=new URLSearchParams(location.search);
 const layer=document.createElement('canvas');
 layer.setAttribute('aria-hidden','true');
 layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated';
 let device,texture,context,pipeline,group,ready=false,stopped=false;
 canvas.dataset.renderer='canvas';
 const oldPosition=canvas.style.position,oldBackground=canvas.style.background;
 function fallback(){
  if(stopped)return;
  stopped=true;
  ready=false;
  layer.remove();
  canvas.style.position=oldPosition;
  canvas.style.background=oldBackground;
  canvas.dataset.renderer='canvas';
  texture?.destroy();
  device?.destroy();
 }
 async function setup(){
  if(!navigator.gpu||params.get('renderer')==='canvas'||params.get('gpu')==='0')return;
  const adapter=await navigator.gpu.requestAdapter();
  if(!adapter||adapter.info?.isFallbackAdapter||adapter.isFallbackAdapter)return;
  device=await adapter.requestDevice();
  device.lost.then(fallback);
  device.addEventListener('uncapturederror',fallback);
  context=layer.getContext('webgpu');
  const format=navigator.gpu.getPreferredCanvasFormat();
  context.configure({device,format,alphaMode:'opaque'});
  const module=device.createShaderModule({code:`
   @group(0) @binding(0) var world:texture_2d<f32>;
   @vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
    let p=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
    return vec4f(p[i],0,1);
   }
   @fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f {
    return textureLoad(world,vec2i(p.xy)/2,0);
   }`});
  pipeline=await device.createRenderPipelineAsync({layout:'auto',
   vertex:{module,entryPoint:'vs'},fragment:{module,entryPoint:'fs',targets:[{format}]}});
  ready=!stopped;
 }
 setup().catch(fallback);
 return (surface,pitch)=>{
  screen.clearRect(0,0,canvas.width,canvas.height);
  if(ready)try{
   if(pitch!==2)throw Error('unexpected pixel size');
   if(!texture||texture.width!==surface.width||texture.height!==surface.height){
    texture?.destroy();
    texture=device.createTexture({size:[surface.width,surface.height],format:'rgba8unorm',
     usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});
    group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:texture.createView()}]});
   }
   if(layer.width!==canvas.width)layer.width=canvas.width;
   if(layer.height!==canvas.height)layer.height=canvas.height;
   device.queue.copyExternalImageToTexture({source:surface},{texture,premultipliedAlpha:true},[surface.width,surface.height]);
   const encoder=device.createCommandEncoder();
   const pass=encoder.beginRenderPass({colorAttachments:[{view:context.getCurrentTexture().createView(),
    loadOp:'clear',clearValue:[0,0,0,1],storeOp:'store'}]});
   pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.draw(3);pass.end();
   device.queue.submit([encoder.finish()]);
   if(!layer.isConnected){
    canvas.before(layer);
    if(getComputedStyle(canvas).position==='static')canvas.style.position='relative';
    canvas.style.background='transparent';
    canvas.dataset.renderer='webgpu';
   }
   return;
  }catch{fallback()}
  screen.drawImage(surface,0,0,surface.width*pitch,surface.height*pitch);
 };
}
