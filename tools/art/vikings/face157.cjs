// Native correction pass for the retained 156 poses. 80 px cells, origin (40,48),
// 36 px standing height, exclusive sole 70. A native pixel is two world units.
// Coordinates are visor and wrist landmarks, never the alpha box of a frame.
module.exports=function correctFaces(atlas,id){
 if(id!==0&&id!==1)throw Error('Expected Erik or Baleog');
 const address=(n,x,y)=>4*((Math.floor(n/8)*80+y)*atlas.width+n%8*80+x);
 const paint=(n,x,y,rows,palette)=>{
  for(const [v,row]of rows.entries())for(const [u,k]of [...row].entries()){
   if(k===' ')continue;
   atlas.data.writeUInt32BE(palette[k],address(n,x+u,y+v));
  }
 };
 const ink=0x27191bff,shadow=0x743824ff,skin=0xd07341ff,light=0xffbf78ff;
 const face=[ink,shadow,skin,light,0xffeac0ff,0x171723ff,0xb34e23ff,0xed9e4dff];
 // Far eye sits beneath the right rim. The lit cheek and nose separate
 // two dark eye sockets without a bright white band through the helmet.
 const eyes=id===0?[' 10000 ',' 452450',' 123321','  6611 ']:[' 10000 ',' 452450',' 123321','  7711 '];
 const anchors=id===0?
 [[41,44],[42,44],[43,42],[42,42],[42,43],[42,44],[42,42],[41,43],
 [39,42],[39,42],[39,42],[39,42]]:
 [[37,41],[37,41],[37,40],[37,40],[38,41],[37,41],[37,40],[37,40],
 [38,41],[38,41],[38,41],[38,41]];
 anchors.forEach(([x,y],n)=>paint(n,x,y,eyes,face));
 // Keep the head tilt, flinch and dipped bash visor as authored. Reuse
 // the open eyes only when the face is forward and clear of equipment.
 const air=id===0?[[41,42],[41,40],[41,42],[40,44],[40,45],[41,44],[38,44]]:
                   [[40,40],[40,40],[41,41],[41,43],[41,43],[41,40],[39,42]];
 air.forEach(([x,y],i)=>paint(18+i,x,y,eyes,face));
 if(id===0){
  // Deliberate curled fingers as the farther hand passes the beard.
  for(const [n,x,y]of [[0,52,47],[1,52,49],[2,51,50],[3,48,51],[4,47,53],[5,48,53],[6,50,49],[7,52,48]]){
   for(let v=y-1;v<y+5;v++)for(let u=x+4;u<60;u++)atlas.data.writeUInt32BE(0,address(n,u,v));
   paint(n,x,y,[' 10 ','2341','1320',' 00 '],face);
  }
 }else{
  // Fill holes between mail and cheek on the fifth recovery key.
  paint(5,34,43,['00','00',' 0'],[0x292638ff]);
 }
};
