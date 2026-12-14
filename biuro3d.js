import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
const $=id=>document.getElementById(id);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xd9e6eb);scene.fog=new THREE.Fog(0xd9e6eb,30,86);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.05,120);camera.rotation.order='YXZ';
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;$('scene').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9e8f2,0xcdbca9,2.15));
const sun=new THREE.DirectionalLight(0xffe4c2,2.15);sun.position.set(-8,19,-17);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-27;sun.shadow.camera.right=27;sun.shadow.camera.top=19;sun.shadow.camera.bottom=-19;sun.shadow.normalBias=.026;scene.add(sun);
const c=(hex,metalness=0,roughness=.7)=>new THREE.MeshStandardMaterial({color:hex,metalness,roughness});
const M={wall:c(0xe7e9e5),white:c(0xf2f0e9),wood:c(0x967052,.08,.48),woodDark:c(0x4b3b32,.08,.42),green:c(0x244e49,.05,.52),black:c(0x17232b,.18,.34),metal:c(0x596a70,.72,.27),teal:c(0x65cdbb,.22,.3),purple:c(0x77718f,.08,.42),screen:new THREE.MeshStandardMaterial({color:0x0c1e2a,emissive:0x0b3440,emissiveIntensity:.42,metalness:.2,roughness:.28}),glass:new THREE.MeshPhysicalMaterial({color:0xd8edf0,transparent:true,opacity:.18,metalness:.12,roughness:.08,side:THREE.DoubleSide,depthWrite:false}),floor:c(0xefe1ca,0,.68),rug:c(0x315b58,0,.9),gold:c(0xc9a36c,.4,.3)};
function woodTexture(){const can=document.createElement('canvas');can.width=512;can.height=512;const g=can.getContext('2d');g.fillStyle='#ccaa81';g.fillRect(0,0,512,512);let seed=91827;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};for(let i=0;i<240;i++){let x=rand()*512;g.strokeStyle='rgba(94,61,36,'+(rand()*.18+.03)+')';g.lineWidth=rand()*2+0.3;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rand()*28-14,170,x+rand()*20-10,340,x+rand()*30-15,512);g.stroke()}const t=new THREE.CanvasTexture(can);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(7,3);t.colorSpace=THREE.SRGBColorSpace;return t}M.floor.map=woodTexture();M.floor.needsUpdate=true;
const things=[],colliders=[],avatars=[],panels=[],hotspots=[];const G=(geo,mat,x=0,y=0,z=0,parent=scene)=>{const mesh=new THREE.Mesh(geo,mat);mesh.position.set(x,y,z);parent.add(mesh);mesh.receiveShadow=true;mesh.castShadow=true;return mesh};
function block(x,y,z,w,h,d,mat,collide=false,parent=scene){const mesh=G(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);if(collide&&parent===scene)colliders.push({x,z,w,d});return mesh}
function sphere(x,y,z,r,mat,parent=scene){return G(new THREE.SphereGeometry(r,24,16),mat,x,y,z,parent)}
function tube(x,y,z,r,h,mat,parent=scene){return G(new THREE.CylinderGeometry(r,r,h,24),mat,x,y,z,parent)}
function label(s,x,y,z,{size=.15,color='#f3faf7',bg='rgba(13,27,35,.72)',parent=scene}={}){const can=document.createElement('canvas');can.width=640;can.height=128;const g=can.getContext('2d');g.fillStyle=bg;g.beginPath();g.roundRect(8,8,624,112,28);g.fill();g.strokeStyle='rgba(130,218,199,.65)';g.lineWidth=3;g.stroke();g.fillStyle=color;g.font=s.length<=3?'700 77px Arial':'700 53px Arial';g.textAlign='center';g.textBaseline='middle';if(s.length<=3){g.translate(320,65);g.scale(1.7,1);g.fillText(s,0,0)}else g.fillText(s,320,65,580);const tex=new THREE.CanvasTexture(can);tex.colorSpace=THREE.SRGBColorSpace;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,depthTest:true}));sp.position.set(x,y,z);sp.scale.set(size*(s.length<=3?2.4:4.6),size*.92,1);parent.add(sp);return sp}
function addHotspot(name,x,z,description,kind='object',fn){const target=sphere(x,1.25,z,.39,new THREE.MeshStandardMaterial({color:0x72eadc,emissive:0x3cc5b9,emissiveIntensity:.8,transparent:true,opacity:.17}));const halo=new THREE.Mesh(new THREE.TorusGeometry(.25,.025,6,28),M.teal);halo.position.set(x,1.4,z);halo.rotation.x=Math.PI/2;if(kind==="advisor")target.position.y=placements[avatars.length-1].seated?1.18:1.49;target.visible=false;target.castShadow=false;halo.visible=false;hotspots.push({name,x,z,description,kind,fn,target,halo});target.userData.hotspot=hotspots[hotspots.length-1];return target}
const rooms=[{name:'Pracownia AI',x:-13.5,start:-18,end:-9,color:'#5db2b0'},{name:'Strefa kawy',x:-4.5,start:-9,end:0,color:'#d6b48f'},{name:'Sala szkoleniowa',x:4.5,start:0,end:9,color:'#86a0ca'},{name:'Centrum automatyzacji',x:13.5,start:9,end:18,color:'#9d8fca'}];
block(0,-.2,0,36,.4,12,M.floor);
const ceilingMat=c(0xd9ddd8,.04,.72),ceilingDark=c(0x27343a,.25,.48),lightMat=new THREE.MeshStandardMaterial({color:0xfff4dc,emissive:0xffdca1,emissiveIntensity:1.15});
for(const x of [-13.5,-4.5,4.5,13.5]){block(x,3.66,0,9,.16,12,ceilingMat).castShadow=false;block(x,3.55,-5.68,8.15,.08,.12,ceilingDark);block(x,3.55,5.68,8.15,.08,.12,ceilingDark);for(const z of [-2.8,2.8]){block(x,3.565,z,2.7,.035,.62,lightMat);const glow=new THREE.PointLight(0xfff6e6,3.8,6,2);glow.position.set(x,3.35,z);scene.add(glow)}}
for(const x of [-9,0,9])block(x,3.48,0,.16,.22,12,ceilingDark);
for(const z of [-6,6]){block(0,.38,z,36,.76,.23,M.wall);block(0,3.05,z,36,1.05,.23,M.wall)}
for(let x=-17;x<=17;x+=2.6){block(x,1.85,-5.98,.10,2.3,.1,M.metal);block(x,1.85,5.98,.1,2.3,.1,M.metal);if(x<17){const gl=block(x+1.3,1.85,-5.96,2.45,2.25,.07,M.glass);gl.castShadow=false}}
for(const z of [-5.84,5.84]){block(0,.82,z,35.7,.09,.18,M.woodDark);block(0,2.61,z,35.7,.09,.18,M.woodDark);for(let x=-16.9;x<=16.9;x+=2.6)block(x,1.7,z,.045,1.72,.13,M.metal)}
for(const x of [-17.2,-8.8,.2,9.2,17.2]){block(x,.18,-5.72,.09,.30,.22,M.gold);block(x,.18,5.72,.09,.30,.22,M.gold)}

block(-18,1.8,0,.25,3.6,12,M.wall);block(18,1.8,0,.25,3.6,12,M.wall);
for(const x of [-9,0,9]){block(x,1.8,-3.85,.23,3.6,4.3,M.wall,true);block(x,1.8,3.85,.23,3.6,4.3,M.wall,true);block(x,3.35,0,.23,.5,3.4,M.wall)}
for(const p of [-9,0,9]){block(p,2.85,-1.7,.2,.65,.12,M.woodDark);block(p,2.85,1.7,.2,.65,.12,M.woodDark)}
// City skyline outside the window, fully geometric.
const city=c(0xa9bdca);for(let i=0;i<52;i++){const x=-34+i*1.4;const h=2+(Math.sin(i*27.3)+1)*2.4;block(x,h/2-.6,-22-(i%5),1.04,h,1.3,i%4===0?c(0x8ca5af):city)}
for(const room of rooms){for(const z of [0]){const l=new THREE.PointLight(0xfff8ec,2.4,9,2);l.position.set(room.x,3,z);scene.add(l)}}
function wallArt(x,z,title,accent){const frame=c(0x34434a,.42,.35),paper=c(0xe5e2d8,.02,.8);block(x,2.05,z,1.72,1.12,.10,frame);block(x,2.05,z-.06,1.55,.95,.025,paper);block(x-.39,2.05,z-.08,.05,.68,.018,accent);block(x+.10,2.28,z-.08,.66,.045,M.woodDark);block(x+.10,2.12,z-.08,.82,.025,M.metal);block(x+.10,1.98,z-.08,.55,.025,accent);block(x+.10,1.82,z-.08,.75,.025,M.woodDark);label(title,x,2.78,z-.1,{size:.105,color:'#21323a',bg:'rgba(236,235,225,.92)'});}
wallArt(-13.5,5.70,'INTELLIGENCE',M.teal);wallArt(-4.5,5.70,'PEOPLE FIRST',M.gold);wallArt(4.5,5.70,'LEARNING',M.purple);wallArt(13.5,5.70,'AUTOMATION',M.teal);

// Continuous oak flooring remains visible between the room-specific rugs.
// Furniture components
function makeMonitorTexture(){const can=document.createElement('canvas');can.width=512;can.height=320;const g=can.getContext('2d');g.fillStyle='#101f2b';g.fillRect(0,0,512,320);g.fillStyle='#70d5c0';g.fillRect(24,24,90,7);g.fillStyle='#dce9e6';g.font='600 20px Arial';g.fillText('RADA 21 / INTELLIGENCE',24,65);g.fillStyle='#28404a';g.fillRect(24,86,464,2);for(let i=0;i<4;i++){g.fillStyle=['#65cdbb','#c9a36c','#7b86b2','#8db7aa'][i];g.fillRect(26+i*116,116,82,54);g.fillStyle='#dbe7e3';g.font='14px Arial';g.fillText(['ANALIZA','STRATEGIA','DANE','WNIOSKI'][i],26+i*116,194)}g.strokeStyle='#67cdbb';g.lineWidth=3;g.beginPath();for(let i=0;i<7;i++){const x=28+i*74,y=270-Math.sin(i*.9)*34-i*4;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();const t=new THREE.CanvasTexture(can);t.colorSpace=THREE.SRGBColorSpace;return t}
const monitorTexture=makeMonitorTexture();
function monitorOffset(x){return (x<-15.5 || (x>9 && x<12)) ? .54 : -.54}
function desk(x,z,rot=0){const root=new THREE.Group();root.position.set(x,0,z);root.rotation.y=rot;scene.add(root);block(0,.84,0,2.05,.12,.98,M.wood,false,root);block(0,.765,0,1.98,.035,.91,M.woodDark,false,root);for(const sx of [-.84,.84])for(const sz of [-.34,.34])block(sx,.40,sz,.075,.76,.075,M.metal,false,root);const mx=monitorOffset(x);block(mx,1.26,-.22,.86,.56,.075,M.black,false,root);const display=block(mx,1.26,-.174,.79,.47,.018,M.screen,false,root);display.material=new THREE.MeshBasicMaterial({map:monitorTexture});block(mx,.95,-.19,.07,.22,.07,M.metal,false,root);block(0,.92,.22,.72,.025,.26,M.black,false,root);block(-Math.sign(mx)*.74,1.02,.22,.14,.16,.14,M.white,false,root);block(Math.sign(mx)*.67,.91,.22,.15,.018,.19,M.gold,false,root);root.scale.y=.87;colliders.push({x,z,w:2.15,d:1.12});return root}
function chair(x,z,rot=0){const root=new THREE.Group();root.position.set(x,0,z);root.rotation.y=rot;scene.add(root);const upholstery=c(0x354c4b,.02,.86);tube(0,.25,0,.055,.36,M.metal,root);G(new THREE.CylinderGeometry(.30,.34,.13,32),upholstery,0,.41,0,root);const back=G(new THREE.CapsuleGeometry(.29,.42,6,16),upholstery,0,.99,.27,root);back.scale.set(1.06,.74,.32);back.position.set(0,.8,.267);back.rotation.x=.09;for(const sx of [-.42,.42]){tube(sx,.55,.03,.035,.35,M.metal,root);block(sx,.72,.03,.08,.07,.42,M.black,false,root)}for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const leg=G(new THREE.CylinderGeometry(.018,.025,.25,12),M.metal,Math.cos(a)*.25,.13,Math.sin(a)*.25,root);leg.position.set(Math.cos(a)*.157,.089,Math.sin(a)*.157);leg.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.cos(a),0,Math.sin(a)));sphere(Math.cos(a)*.29,.035,Math.sin(a)*.29,.045,M.black,root)}return root}
function plant(x,z,s=1){colliders.push({x,z,w:.52*s,d:.52*s});const potMat=c(0x766052,.08,.55);G(new THREE.CylinderGeometry(.19*s,.25*s,.48*s,32),potMat,x,.24*s,z);tube(x,.49*s,z,.20*s,.045*s,M.gold);const root=new THREE.Group();root.position.set(x,.48*s,z);scene.add(root);const greens=[c(0x285a4c),c(0x397b63),c(0x568d70)];for(let i=0;i<9;i++){const a=i*Math.PI*2/9;const leaf=G(new THREE.SphereGeometry(1,20,14),greens[i%3],Math.cos(a)*.20*s,.42*s+(i%3)*.12*s,Math.sin(a)*.20*s,root);leaf.scale.set(.105*s,.43*s,.075*s);leaf.rotation.z=-Math.cos(a)*.48;leaf.rotation.x=Math.sin(a)*.48}const center=G(new THREE.SphereGeometry(.12*s,20,14),greens[1],0,.63*s,0,root);center.scale.set(.8,1.7,.8)}
function seat(x,z,w=2){const fabric=c(0x536e68,.02,.92),base=c(0x3d4b4b,.12,.58);for(const dx of [-w*.4,w*.4])block(x+dx,.14,z,.09,.28,.6,M.black);block(x,.40,z,w,.24,.78,base,true);block(x,.58,z,w-.08,.24,.72,fabric);block(x,.91,z+.32,w-.08,.72,.20,fabric);for(const dx of [-w/2+.10,w/2-.10]){block(x+dx,.70,z,.14,.46,.78,base);block(x+dx,.78,z-.02,.13,.36,.65,fabric)}for(let i=0;i<3;i++)block(x-w*.30+i*w*.30,.714,z,.012,.012,.55,M.gold)}
function bookcase(x,z){block(x,1.2,z,1.7,2.35,.36,M.woodDark,true);for(let i=0;i<4;i++){block(x, .3+i*.56,z+.21,1.58,.06,.36,M.wood);for(let j=0;j<7;j++)block(x-.6+j*.2,.48+i*.56,z+.25,.11,.29,.12,[M.green,M.purple,M.gold,M.white][(i+j)%4])}}
function screen(x,z,txt){block(x,1.85,z,2.5,1.4,.14,M.black);block(x,1.85,z+.095,2.34,1.25,.015,M.screen);const canvas=document.createElement('canvas');canvas.width=960;canvas.height=512;
 const g=canvas.getContext('2d');g.fillStyle='#102939';g.fillRect(0,0,960,512);
 g.fillStyle='#71e2c8';g.font='bold 38px Arial';g.fillText('RADA  21     /     STUDIO',60,85);
 g.fillStyle='#fff';g.font='bold 90px Arial';g.fillText(txt,60,238,840);
 for(let i=0;i<9;i++){g.fillStyle=i<4?'#67d7bf':'#386072';g.fillRect(60+i*94,405,78,18)}
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 block(x,1.85,z+.11,2.34,1.25,.012,new THREE.MeshBasicMaterial({map}));}
function rug(x,z,w=4,d=2){block(x,.012,z,w,.025,d,c(0x253f40,.02,.95));block(x,.03,z,w-.12,.018,d-.12,M.rug);for(const sx of [-1,1])for(const sz of [-1,1])sphere(x+sx*(w/2-.12),.035,z+sz*(d/2-.12),.025,M.gold)}
// Every seat and its occupant share a single transform. Local forward is -Z.
const placements=[];
function place(index,x,z,yaw=0,seated=true){
  placements[index]={x,z,yaw,seated};
  if(seated) chair(x,z,yaw);
  colliders.push({x,z,w:.92,d:.86});
}
function workbench(index,x,z,side){
  const yaw=side<0?Math.PI:0;
  desk(x,z,yaw);
  place(index,x,z+side*.81,yaw);
}
for(const [center,ids] of [[-13.5,[0,1,2,3,4]],[13.5,[8,9,17,18,19]]]){
  for(const [i,offset] of [-2.62,0,2.62].entries())workbench(ids[i],center+offset,-2.65,-1);
  for(const [i,offset] of [-1.56,1.56].entries())workbench(ids[i+3],center+offset,2.85,1);
  screen(center,-5.65,center<0?'AI / RESEARCH':'FLOW / n8n');
  plant(center-3.7,4.8,1.22);
  plant(center+3.72,-4.98,1.1);
}
bookcase(-16.8,-5.5);
block(16.8,1,3.5,.58,1.98,.52,M.green,true);
block(16.8,1.53,3.22,.42,.06,.04,M.gold);
// Coffee counter, meeting table and a conversation area
block(-4.5,.47,-5.24,6.7,.94,.82,M.wood,true);
block(-4.5,.97,-5.24,6.8,.07,.88,M.white);
for(let x=-7.3;x<-1.6;x+=.94)block(x,.48,-4.82,.018,.87,.02,M.woodDark);
block(-2,1.32,-5.18,.71,.64,.58,M.black);
block(-2,1.49,-4.87,.59,.16,.04,M.metal);
for(const x of [-2,-2.68,-2.94,-3.2])tube(x,1.08,-4.94,.07,.15,M.white);
plant(-8.26,-3.95);
place(5,-7.13,-3.65,-2.15,false);
place(6,-5.97,-3.68,2.15,false);
rug(-4.5,3.35,4.9,3.65);
tube(-4.5,.75,3.35,1.04,.08,M.wood);
tube(-4.5,.36,3.35,.09,.72,M.metal);
tube(-4.5,.045,3.35,.48,.07,M.black);
for(const [i,a] of [-1.22,0,1.22].entries()){
  place([7,15,16][i],-4.5+1.34*Math.sin(a),3.35+1.34*Math.cos(a),a);
  tube(-4.5+.73*Math.sin(a),.87,3.35+.73*Math.cos(a),.066,.16,M.white);
}
tube(-4.5,3.14,3.35,.017,.9,M.metal);
G(new THREE.ConeGeometry(.39,.27,32),M.gold,-4.5,2.65,3.35);
plant(-1.2,4.7,1.32);
seat(-7.58,4.85,1.96);
// Classroom faces the display. The presenter stands clear of its projection.
screen(4.5,-5.65,'KURS AI');
place(10,6.91,-4.68,Math.PI-.65,false);
for(const [i,x] of [2.12,3.62,5.38,6.88].entries()){
  block(x,.75,-2.48,1.42,.075,.75,M.wood,true);
  for(const sx of [-.59,.59])for(const sz of [-.27,.27])
    block(x+sx,.36,-2.48+sz,.045,.72,.045,M.metal);
  block(x,.8,-2.39,.37,.02,.26,M.white);
  block(x+.24,.808,-2.4,.014,.014,.2,M.black);
  place(11+i,x,-1.8);
}
block(7.72,1.62,-5.56,1.52,1.17,.13,M.green);
for(let i=0;i<6;i++)block(7.22+i%3*.48,1.85-Math.floor(i/3)*.43,-5.48,.32,.26,.03,[M.gold,M.white,M.teal][i%3]);
bookcase(1.25,5.36);plant(8,4.6,1.35);plant(1,-5,1.25);
rug(4.5,3.72,4.6,3);
seat(4.5,4.98,3.5);
block(4.5,.47,3.48,2,.08,.87,M.wood,true);
for(const x of [3.72,5.28])block(x,.23,3.48,.07,.46,.72,M.metal);
const expertNames=['Research rynku','Produkty cyfrowe','Marka i pozycjonowanie','Content i social media','SEO i WWW','Reklamy płatne','AI Creative Studio','Sprzedaż i afiliacja','Automatyzacje','Finanse i analityka'];
const sageNames=['Podstawy','Adwokat diabła','Długi horyzont','Minimalista','Skalowanie','Klient','Ryzyko','Innowacja','Dowody','Etyka'];
function advisor(id,name,x,z,color){
 const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);
 const outfit=c(color,.12,.38),fabric=c(0x263a40,.04,.62),skin=c(0xd8c8b6,.04,.58),visor=c(0x13242d,.35,.24),accent=c(id.startsWith('A')?0x70c9b7:0xc6a779,.35,.3);
 const capsule=(r,len,mat,px,py,pz,parent=root)=>G(new THREE.CapsuleGeometry(r,len,6,16),mat,px,py,pz,parent);
 const {yaw,seated}=placements[avatars.length];
 root.rotation.y=yaw;
 const hip=seated ? .55:.86;
 function limb(a,b,r,mat){
   const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);
   const mid=start.clone().lerp(end,.5);
   const mesh=capsule(r,start.distanceTo(end),mat,mid.x,mid.y,mid.z);
   mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.sub(start).normalize());
 }
 const torso=capsule(.18,.24,outfit,0,hip+.21,0);
 torso.scale.set(1.17,1,.82);
 tube(0,hip+.53,0,.085,.15,skin,root);
 const headY=hip+.73;
 const gaze=new THREE.Group();root.add(gaze);gaze.rotation.y=placements[avatars.length].look||0;
 sphere(0,headY,0,.216,skin,gaze).scale.set(.97,1.07,.94);
 sphere(0,headY,-.17,.17,visor,gaze).scale.set(1,.56,.37);
 for(const s of [-1,1]){
   sphere(s*.066,headY,-.23,.022,M.teal,gaze);
   const knee=[s*.116,seated ? .49:.47,seated?-.38:-.025];
   limb([s*.116,hip,0],knee,.088,fabric);
   limb(knee,[s*.116,.12,knee[2]],.076,fabric);
   sphere(s*.116,.078,knee[2]-.055,.1,M.black,root).scale.set(.96,.78,1.55);
   const elbow=[s*.265,hip+.16,seated?-.165:-.025];
   const hand=[s*(seated ? .17:.26),seated ? .85:hip-.09,seated?-.54:-.12];
   limb([s*.193,hip+.387,0],elbow,.072,outfit);
   limb(elbow,hand,.052,outfit);
   sphere(...hand,.063,skin,root);
 }
 block(0,hip+.31,-.154,.07,.13,.016,accent,false,root);
 const tag=label(id,0,headY+.36,0,{size:.17,parent:root});
 avatars.push({root,id,name,tag});
 addHotspot(id+' — '+name,x,z,'Rola doradcza RADA 21: '+name,'advisor',()=>showPanel(id+' — '+name,'Ten ekspert lub mędrzec jest perspektywą analityczną, a nie działającym w tle agentem. Wybierz temat na głównej stronie, aby przygotować prompt do analizy.'));
}
const positions=placements.map(({x,z})=>[x,z]);
positions.forEach((p,i)=>advisor((i<10?'A'+String(i+1).padStart(2,'0'):'M'+String(i-9).padStart(2,'0')),i<10?expertNames[i]:sageNames[i-10],p[0],p[1],i<10?0x397d79:0x70618f));
// Robot SZEFO AAA, real geometry + procedural animation
const robot=new THREE.Group();robot.position.set(-4.5,0,-2.04);scene.add(robot);
const shell=c(0xe9efeb,.24,.28),face=c(0x102733,.38,.2),joint=c(0x829b9a,.48,.28);
const body=G(new THREE.CapsuleGeometry(.34,.52,8,24),shell,0,.83,0,robot);body.scale.set(1,.95,.82);sphere(0,1.23,0,.24,joint,robot);
const head=sphere(0,1.62,0,.43,shell,robot);head.scale.set(1.08,.92,.84);
const visor=G(new THREE.SphereGeometry(1,40,24),face,0,1.63,-.335,robot);visor.scale.set(.34,.20,.085);
const eyes=[];for(const x of [-.145,.145]){const eye=sphere(x,1.65,-.405,.072,M.teal,robot);eye.scale.set(1,1.12,.55);eyes.push(eye)}
const brow=G(new THREE.TorusGeometry(.18,.012,8,40,Math.PI),M.gold,0,1.91,-.25,robot);brow.rotation.z=Math.PI;
tube(0,2.08,0,.025,.25,M.metal,robot);sphere(0,2.22,0,.07,M.teal,robot);
G(new THREE.CylinderGeometry(.12,.12,.025,32),M.gold,0,.92,-.28,robot).rotation.x=Math.PI/2;
const armL=new THREE.Group();armL.position.set(-.39,1.12,0);robot.add(armL);G(new THREE.CapsuleGeometry(.095,.30,6,16),shell,0,-.20,0,armL);sphere(0,-.42,0,.105,joint,armL);G(new THREE.CapsuleGeometry(.075,.24,6,16),shell,0,-.58,0,armL);
const armR=new THREE.Group();armR.position.set(.39,1.12,0);robot.add(armR);G(new THREE.CapsuleGeometry(.095,.30,6,16),shell,0,-.20,0,armR);sphere(0,-.42,0,.105,joint,armR);G(new THREE.CapsuleGeometry(.075,.24,6,16),shell,0,-.58,0,armR);
for(const x of [-.16,.16]){G(new THREE.CapsuleGeometry(.12,.35,6,16),shell,x,.25,0,robot);G(new THREE.SphereGeometry(.14,24,16),face,x,.08,-.08,robot)}
colliders.push({x:-4.5,z:-2.04,w:1,d:.86});const botLabel=label('SZEFO AAA',0,2.42,0,{size:.16,parent:robot});const robotHotspot=addHotspot('SZEFO AAA — Moderator',-4.5,-2.04,'Moderator i przewodnik Rady Ekspertów','robot',()=>showPanel('SZEFO AAA — moderator','Cześć! Jestem SZEFO AAA, moderatorem Rady Ekspertów. Dobieram potrzebne perspektywy, koordynuję debatę i przygotowuję rekomendację. Mogę wyjaśnić role Rady i pokazać generator zgłoszeń. Rozmowa jest demonstracją, nie połączeniem z modelem.',true));
const promptSites=[['Komputer AI',-13.5,-2.2,'Otwórz generator analizy na stronie RADA 21','computer'],['Biblioteka',-16.8,-5,'Biblioteka promptów i materiałów','library'],['Ekspres kawowy',-2,-4.2,'Losowa ciekawostka o AI','coffee'],['Ekran szkoleniowy',4.5,-5.2,'Podstawy korzystania z RADA 21','training'],['Tablica projektów',7.72,-5.3,'Twoje lokalne projekty na stronie RADA 21','projects'],['Automatyzacje',13.5,-5.2,'Przykłady procesów n8n jako inspiracja, bez uruchamiania workflow','automation'],['Skrzynka kontaktowa',16.8,3.22,'Formularz kontaktowy w przygotowaniu','contact']];
for(const [name,x,z,desc,kind] of promptSites)addHotspot(name,x,z,desc,kind,()=>showPanel(name,desc));
function showPanel(title,text,robotMode=false){$('modalTitle').textContent=title;$('modalText').textContent=text;$('modalActions').innerHTML='';const add=(label,callback)=>{const b=document.createElement('button');b.textContent=label;b.onclick=callback;$('modalActions').append(b)};if(robotMode){add('Jak działa RADA 21?',()=>{$('modalText').textContent='Moderator AAA dobiera adekwatne perspektywy 10 ekspertów i 10 mędrców, zestawia ich argumenty i przekazuje rekomendację. Decyzja należy do człowieka.'});add('Przygotuj analizę',()=>location.href='index.html#workspace')}else if(title.includes('Komputer'))add('Przejdź do generatora',()=>location.href='index.html#workspace');else if(title.includes('Biblioteka'))add('Otwórz bibliotekę',()=>location.href='index.html#prompts');else if(title.includes('projek'))add('Otwórz projekty',()=>location.href='index.html#history');else if(title.includes('kaw')){$('modalText').textContent=['AI nie zastępuje decyzji. Może pomóc je lepiej uzasadniać.','Najlepszy prompt zaczyna się od jasnego celu i kontekstu.','Weryfikacja źródeł jest równie ważna jak jakość odpowiedzi.'][Math.floor(Math.random()*3)]}else if(title.includes('kontakt')){$('modalText').textContent='Wersja demonstracyjna nie wysyła żadnych wiadomości. Kontakt będzie wymagał osobnej konfiguracji i zgody użytkownika.'} $('dialog').hidden=false;paused=true}
function closePanel(){$('dialog').hidden=true;paused=false}
$('modalClose').onclick=closePanel;
const player={x:-4.5,z:-4.35,yaw:Math.PI,pitch:-.035,target:null,bob:0};const keys={};let paused=false,drag=false,oldX=0,oldY=0,lookTouch=null,stickTouch=null,joy={x:0,y:0},time=0,focused=null;
function teleport(x){player.x=x;player.z=x===4.5?2.42:x===-4.5?1.75:1.46;player.yaw=0;player.pitch=-.095;player.target=null;updateRegion();$('map').hidden=true}
function updateRegion(){const r=rooms.find(r=>player.x>=r.start&&player.x<r.end)||rooms[3];$('room').textContent=r.name;$('mapName').textContent=r.name}
function canWalk(x,z){const radius=.34;if(x<-17.45||x>17.45||z<-5.48||z>5.48)return false;for(const p of [-9,0,9])if(Math.abs(x-p)<radius+.18&&Math.abs(z)>1.52)return false;for(const o of colliders){if(Math.abs(x-o.x)<o.w/2+radius&&Math.abs(z-o.z)<o.d/2+radius)return false}return true}
function move(dx,dz){let nx=player.x+dx,nz=player.z+dz;if(canWalk(nx,player.z))player.x=nx;if(canWalk(player.x,nz))player.z=nz;updateRegion()}
const ray=new THREE.Raycaster();const viewport=new THREE.Vector2();const floorRay=new THREE.Plane(new THREE.Vector3(0,1,0),0);function objectAhead(){camera.getWorldDirection(viewport3);ray.set(camera.position,viewport3);const hits=ray.intersectObjects(hotspots.map(h=>h.target));return hits.length&&hits[0].distance<3.5?hits[0].object.userData.hotspot:null}const viewport3=new THREE.Vector3();
function interact(){if(paused)return;let h=focused;if(!h){h=hotspots.reduce((best,v)=>{const d=Math.hypot(v.x-player.x,v.z-player.z);return d<2.2&&(!best||d<best.d)?{d,v}:best},null)?.v}if(h){h.fn()}else $('toast').textContent='Podejdź bliżej do stanowiska lub robota.'}
function updatePrompt(){focused=objectAhead();const d=hotspots.reduce((a,h)=>{const d=Math.hypot(h.x-player.x,h.z-player.z);return d<1.85&&(!a||d<a.d)?{h,d}:a},null);const h=focused||d?.h;$('interactHint').hidden=!h;if(h)$('interactHint').textContent='E · '+h.name}
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea'))return;keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='KeyE')interact();if(e.code==='KeyM')toggleMap();if(e.code==='KeyR'){teleport(-4.5);}if(e.code==='Escape'){closePanel();$('map').hidden=true;$('help').hidden=true}});document.addEventListener('keyup',e=>keys[e.code]=false);
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){if(e.clientX>innerWidth*.40){lookTouch=e.pointerId;oldX=e.clientX;oldY=e.clientY}return}drag=true;oldX=e.clientX;oldY=e.clientY});
window.addEventListener('pointermove',e=>{if((e.pointerType==='touch'&&e.pointerId!==lookTouch)||(!drag&&e.pointerType!=='touch'))return;const dx=e.clientX-oldX,dy=e.clientY-oldY;oldX=e.clientX;oldY=e.clientY;player.yaw-=dx*.0032;player.pitch=Math.max(-1.12,Math.min(1.12,player.pitch-dy*.0028))});window.addEventListener('pointerup',e=>{if(e.pointerType==='touch'&&lookTouch===e.pointerId)lookTouch=null;drag=false});
renderer.domElement.addEventListener('click',e=>{if(paused||e.pointerType==='touch')return;const h=objectAhead();if(h&&Math.hypot(h.x-player.x,h.z-player.z)<3){h.fn();return}const ndc=new THREE.Vector2(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(ndc,camera);const p=new THREE.Vector3();if(ray.ray.intersectPlane(floorRay,p)&&p.x>-17.5&&p.x<17.5&&p.z>-5.5&&p.z<5.5)player.target={x:p.x,z:p.z}});
function toggleMap(){$('map').hidden=!$('map').hidden;$('map').setAttribute('aria-hidden',String($('map').hidden))}
$('mapBtn').onclick=toggleMap;$('mapClose').onclick=toggleMap;$('helpBtn').onclick=()=>{$('help').hidden=!$('help').hidden};$('helpClose').onclick=()=>$('help').hidden=true;const resetBtn=$('resetBtn');if(resetBtn)resetBtn.onclick=()=>teleport(-4.5);$('interactBtn').onclick=interact;$('fullBtn').onclick=()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.()};
const mapCanvas=$('miniMap'),ctx=mapCanvas.getContext('2d');mapCanvas.width=740;mapCanvas.height=270;function drawMap(){const W=740,H=270,kx=x=>30+(x+18)/36*680,kz=z=>25+(z+6)/12*220;ctx.clearRect(0,0,W,H);rooms.forEach((r,i)=>{ctx.fillStyle=['#244b57','#4e4a3b','#313f61','#413b58'][i];ctx.fillRect(kx(r.start),kz(-6),kx(r.end)-kx(r.start)-2,220);ctx.fillStyle='#ffffff';ctx.font='bold 14px Arial';ctx.textAlign='center';ctx.fillText(r.name,kx(r.x),50)});for(const x of [-9,0,9]){ctx.strokeStyle='#94c5bf';ctx.lineWidth=5;for(const z of [-5.8,1.6]){ctx.beginPath();ctx.moveTo(kx(x),kz(z));ctx.lineTo(kx(x),kz(z+4.2));ctx.stroke()}}for(const {root,id} of avatars){ctx.fillStyle=id[0]==='A'?'#95eedb':'#decfff';ctx.beginPath();ctx.arc(kx(root.position.x),kz(root.position.z),4,0,Math.PI*2);ctx.fill()}ctx.fillStyle='#54d9c8';ctx.beginPath();ctx.arc(kx(player.x),kz(player.z),8,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(kx(player.x),kz(player.z));ctx.lineTo(kx(player.x-Math.sin(player.yaw)*19/10),kz(player.z-Math.cos(player.yaw)*19/10));ctx.stroke();ctx.fillStyle='#f6b96d';ctx.beginPath();ctx.arc(kx(robot.position.x),kz(robot.position.z),7,0,Math.PI*2);ctx.fill()}
mapCanvas.onclick=e=>{const rect=mapCanvas.getBoundingClientRect();const x=(e.clientX-rect.left)/rect.width;const ix=Math.min(3,Math.max(0,Math.floor((x-.04)/.92*4)));teleport(rooms[ix].x)};
for(const [i,r] of rooms.entries()){const b=document.createElement('button');b.textContent=r.name;b.onclick=()=>teleport(r.x);$('teleports').appendChild(b)}
const joyPad=$('joy'),joyKnob=$('joyKnob');joyPad.addEventListener('pointerdown',e=>{stickTouch=e.pointerId;joyPad.setPointerCapture(e.pointerId);stickMove(e)});joyPad.addEventListener('pointermove',e=>{if(e.pointerId===stickTouch)stickMove(e)});const stickEnd=e=>{if(e.pointerId===stickTouch){stickTouch=null;joy={x:0,y:0};joyKnob.style.transform='translate(-50%,-50%)'}};joyPad.addEventListener('pointerup',stickEnd);joyPad.addEventListener('pointercancel',stickEnd);function stickMove(e){const r=joyPad.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2),n=Math.max(1,Math.hypot(x,y));joy={x:x/n,y:y/n};joyKnob.style.transform='translate(calc(-50% + '+(joy.x*35)+'px),calc(-50% + '+(joy.y*35)+'px))'}
$('qualityBtn').onclick=()=>{renderer.setPixelRatio(Math.min(renderer.getPixelRatio()===1?devicePixelRatio:1,1.7));$('qualityBtn').textContent='Jakość: '+(renderer.getPixelRatio()<=1?'eko':'wysoka')};
function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.06);time+=dt;if(!paused){let forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y;let side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;let len=Math.hypot(forward,side);if(len>1){forward/=len;side/=len}let speed=keys.ShiftLeft?4.8:2.85;if(len>.08){move((-Math.sin(player.yaw)*forward+Math.cos(player.yaw)*side)*dt*speed,(-Math.cos(player.yaw)*forward-Math.sin(player.yaw)*side)*dt*speed);player.target=null;player.bob+=dt*10}else if(player.target){const dx=player.target.x-player.x,dz=player.target.z-player.z;const dist=Math.hypot(dx,dz);if(dist>.14){const a=dt*2.3/dist;const px=player.x,pz=player.z;move(dx*a,dz*a);if(px===player.x&&pz===player.z)player.target=null;player.bob+=dt*9}else player.target=null}camera.position.set(player.x,1.62+Math.sin(player.bob)*.018,player.z);camera.rotation.y=player.yaw;camera.rotation.x=player.pitch}
const dx=player.x-robot.position.x,dz=player.z-robot.position.z;const dist=Math.hypot(dx,dz);robot.rotation.y=Math.atan2(-dx,-dz);robot.position.y=.055;armR.rotation.x=dist<3.4?Math.sin(time*3.2)*.22-.35:Math.sin(time*1.4)*.06;armL.rotation.x=Math.sin(time*1.4)*.06;eyes.forEach((e,i)=>e.scale.y=(Math.sin(time*.8+i*.3)> .997)?.1:1);updatePrompt();drawMap();renderer.render(scene,camera)}
const clock=new THREE.Clock();teleport(-4.5);animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
window.__officeBooted=true;$('loading').hidden=true;$('toast').textContent='WASD — spacer · E — interakcja · M — mapa';

