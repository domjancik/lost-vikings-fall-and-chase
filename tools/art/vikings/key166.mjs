export function isBacking(a,u,v){
 const key=(x,y,strong)=>{
  if(x<0||y<0||x>=a.width||y>=a.height)return true;
  const i=4*(y*a.width+x),r=a.data[i],g=a.data[i+1],b=a.data[i+2];
  return strong ? g-r>83&&b-r>77&&g>139&&b-g<14 :
   g-r>33&&b-r>29&&b-g<17&&g>66;
 };
 if(key(u,v,true))return true;
 if(!key(u,v,false))return false;
 for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(key(u+i,v+j,true))return true;
 return false;
}
