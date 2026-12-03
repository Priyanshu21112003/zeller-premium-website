const THREE_VERSION='0.187.0';
let THREE, OrbitControls, RoomEnvironment;
let renderer,scene,camera,controls,rootGroup,modelGroup,roomObjectUrl=null,resizeObserver,studioReady=false;
const config={model:'cascata',metal:'gold',crystal:'clear',temperature:'warm',scale:1,x:0,y:0};
const metalColors={gold:0xc79a55,chrome:0xc8d1d8,bronze:0x8a5738,black:0x303039};
const crystalColors={clear:0xdcecf6,champagne:0xf1d7a7,smoke:0x9ca8b9,rose:0xe9c0cf};
const lightColors={warm:0xffc16c,neutral:0xfff0d0,cool:0xdce9ff};
const models={cascata:{name:'Cascata',eyebrow:'THE CRYSTAL CASCADE',desc:'A luminous, tiered composition of cut crystal and hand-finished metal.'},regency:{name:'Regency',eyebrow:'THE HERITAGE CHANDELIER',desc:'A classic sculptural silhouette with candle lights, sweeping arms and crystal drops.'},halo:{name:'Halo',eyebrow:'THE CONTEMPORARY RING',desc:'An architectural double-ring statement with suspended crystal prisms.'},botanica:{name:'Botanica',eyebrow:'THE BOTANICAL FORM',desc:'A branching, nature-inspired composition with crystalline glass leaves.'}};
function el(id){return document.getElementById(id)}
function makeMetal(){return new THREE.MeshPhysicalMaterial({color:metalColors[config.metal],metalness:.96,roughness:.2,clearcoat:1,clearcoatRoughness:.12,envMapIntensity:2.1});}
function makeCrystal(){return new THREE.MeshPhysicalMaterial({color:crystalColors[config.crystal],metalness:0,roughness:.045,transmission:.92,thickness:.9,ior:1.52,clearcoat:1,clearcoatRoughness:.025,transparent:true,opacity:.97,envMapIntensity:2.8,side:THREE.DoubleSide});}
function addMesh(parent,geo,mat,pos,rot){const mesh=new THREE.Mesh(geo,mat);if(pos)mesh.position.set(pos[0],pos[1],pos[2]);if(rot)mesh.rotation.set(rot[0],rot[1],rot[2]);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
function rod(parent,a,b,mat,r=.018){const v1=new THREE.Vector3(...a),v2=new THREE.Vector3(...b),d=new THREE.Vector3().subVectors(v2,v1);const mesh=addMesh(parent,new THREE.CylinderGeometry(r,r,d.length(),12),mat,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return mesh;}
function ring(parent,r,y,mat,tube=.024){return addMesh(parent,new THREE.TorusGeometry(r,tube,14,100),mat,[0,y,0],[Math.PI/2,0,0]);}
function crystalDrop(parent,metal,glass,x,y,z,s=1,turn=0){
 const points=[new THREE.Vector2(0,0),new THREE.Vector2(.035,.045),new THREE.Vector2(.085,.13),new THREE.Vector2(.105,.21),new THREE.Vector2(.08,.29),new THREE.Vector2(.035,.36),new THREE.Vector2(0,.39)];
 const drop=addMesh(parent,new THREE.LatheGeometry(points,8),glass,[x,y,z],[0,turn,0]);drop.scale.setScalar(s);
 const cap=addMesh(parent,new THREE.SphereGeometry(.034*s,10,8),metal,[x,y+.39*s,z]);
 return drop;
}
function crystalPrism(parent,metal,glass,x,y,z,s=1,angle=0){
 rod(parent,[x,y+.11*s,z],[x,y+.25*s,z],metal,.012*s);
 addMesh(parent,new THREE.CylinderGeometry(.006*s,.105*s,.42*s,6,1,false),glass,[x,y-.03*s,z],[0,angle,0]);
 addMesh(parent,new THREE.OctahedronGeometry(.105*s,0),glass,[x,y-.29*s,z],[0,angle,0]);
}
function candle(parent,metal,bulbMat,light,x,y,z,angle=0){
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.z=angle;parent.add(g);
 addMesh(g,new THREE.CylinderGeometry(.028,.036,.18,12),metal,[0,.11,0]);
 addMesh(g,new THREE.CylinderGeometry(.07,.065,.045,16),metal,[0,.015,0]);
 addMesh(g,new THREE.CylinderGeometry(.013,.013,.20,8),metal,[0,.24,0]);
 addMesh(g,new THREE.SphereGeometry(.055,16,12),bulbMat,[0,.36,0]);
 const lamp=new THREE.PointLight(light.color,light.intensity,2.4,2);lamp.position.set(0,.37,0);g.add(lamp);
 return g;
}
function curveArm(parent,metal,pts,r=.022){const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));return addMesh(parent,new THREE.TubeGeometry(curve,40,r,10,false),metal);}
function buildModel(){
 if(!THREE||!scene)return;
 if(modelGroup){scene.remove(modelGroup);modelGroup.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.dispose());}});}
 modelGroup=new THREE.Group();scene.add(modelGroup);
 const metal=makeMetal(),glass=makeCrystal(),bulbMat=new THREE.MeshStandardMaterial({color:lightColors[config.temperature],emissive:lightColors[config.temperature],emissiveIntensity:2.2,roughness:.2});
 const light={color:lightColors[config.temperature],intensity:config.temperature==='warm'?1.7:1.15};
 const top=addMesh(modelGroup,new THREE.CylinderGeometry(.20,.24,.09,48),metal,[0,2.02,0]);
 addMesh(modelGroup,new THREE.CylinderGeometry(.095,.095,.42,24),metal,[0,1.78,0]);
 addMesh(modelGroup,new THREE.CylinderGeometry(.055,.055,.32,20),metal,[0,1.48,0]);
 addMesh(modelGroup,new THREE.SphereGeometry(.10,24,16),metal,[0,1.28,0]);
 if(config.model==='cascata'){
  const tiers=[{r:1.08,y:.72,n:28,s:.72},{r:.84,y:.18,n:24,s:.68},{r:.59,y:-.34,n:18,s:.62}];
  tiers.forEach((t,idx)=>{ring(modelGroup,t.r,t.y,metal,.035);for(let i=0;i<t.n;i++){const a=i/t.n*Math.PI*2,x=Math.cos(a)*t.r,z=Math.sin(a)*t.r;rod(modelGroup,[0,1.25-idx*.12,0],[x,t.y+.05,z],metal,.012);crystalDrop(modelGroup,metal,glass,x,t.y-.02,z,t.s,a);} });
  [0,1,2].forEach(i=>{const a=i*Math.PI*2/3;rod(modelGroup,[0,1.25,0],[Math.cos(a)*.32,.93,Math.sin(a)*.32],metal,.022);});
  for(let i=0;i<8;i++){const a=i*Math.PI/4;candle(modelGroup,metal,bulbMat,light,Math.cos(a)*.78,.80,Math.sin(a)*.78,-Math.cos(a)*.12);}
 }else if(config.model==='regency'){
  ring(modelGroup,1.02,.55,metal,.042);ring(modelGroup,.58,.05,metal,.032);
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2,x=Math.cos(a),z=Math.sin(a);
   curveArm(modelGroup,metal,[[0,.78,0],[x*.36,.9,z*.36],[x*.78,.72,z*.78],[x*1.05,.62,z*1.05]],.028);
   candle(modelGroup,metal,bulbMat,light,x*.98,.58,z*.98,-x*.18);
   crystalDrop(modelGroup,metal,glass,x*1.05,.35,z*1.05,.72,a);
   crystalDrop(modelGroup,metal,glass,x*.68,.28,z*.68,.55,a);
  }
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;crystalDrop(modelGroup,metal,glass,Math.cos(a)*.55,-.20,Math.sin(a)*.55,.64,a);}
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;crystalPrism(modelGroup,metal,glass,Math.cos(a)*.34,-.30,Math.sin(a)*.34,.65,a);}
 }else if(config.model==='halo'){
  ring(modelGroup,1.16,.76,metal,.045);ring(modelGroup,.78,.25,metal,.035);ring(modelGroup,.36,-.20,metal,.024);
  for(let i=0;i<36;i++){const a=i/36*Math.PI*2,x=Math.cos(a),z=Math.sin(a);rod(modelGroup,[x*1.16,.76,z*1.16],[x*.78,.25,z*.78],metal,.009);crystalPrism(modelGroup,metal,glass,x*1.16,.70,z*1.16,.62,a);}
  for(let i=0;i<20;i++){const a=i/20*Math.PI*2;crystalPrism(modelGroup,metal,glass,Math.cos(a)*.78,.18,Math.sin(a)*.78,.52,a);}
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;candle(modelGroup,metal,bulbMat,light,Math.cos(a)*.60,.78,Math.sin(a)*.60,0);}
 }else{
  ring(modelGroup,.33,.62,metal,.038);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2,x=Math.cos(a),z=Math.sin(a),end=[x*1.42,.55+Math.sin(a*2)*.18,z*1.42];
   curveArm(modelGroup,metal,[[0,.72,0],[x*.48,.96,z*.48],[x*.92,.78,z*.92],end],.024);
   const leaf=addMesh(modelGroup,new THREE.SphereGeometry(.16,20,12),glass,end,[0,0,a]);leaf.scale.set(.85,.25,1.9);
   const tip=[end[0]*1.10,end[1]-.18,end[2]*1.10];crystalDrop(modelGroup,metal,glass,tip[0],tip[1],tip[2],.58,a);
   if(i%2===0)candle(modelGroup,metal,bulbMat,light,x*.9,.75,z*.9,0);
  }
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;crystalPrism(modelGroup,metal,glass,Math.cos(a)*.34,.18,Math.sin(a)*.34,.55,a);}
 }
 modelGroup.scale.setScalar(config.scale);modelGroup.position.set(config.x,config.y,0);
}
async function initChandelierStudio(){
 const page=el('studio-app'),canvas=el('studio-canvas');if(!page||!canvas)return;
 if(renderer&&renderer.domElement===canvas&&studioReady)return;
 if(renderer){renderer.setAnimationLoop(null);renderer.dispose();}
 if(controls)controls.dispose();if(resizeObserver)resizeObserver.disconnect();
 studioReady=true;
 const status=el('studio-status');
 try{
  if(!THREE){[THREE,{OrbitControls},{RoomEnvironment}]=await Promise.all([import('three'),import('three/addons/controls/OrbitControls.js'),import('three/addons/environments/RoomEnvironment.js')]);}
  scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(34,1,.1,80);camera.position.set(0,1.1,7.3);
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
  const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;
  scene.add(new THREE.HemisphereLight(0xe9e4dc,0x201c2b,1.5));
  const key=new THREE.DirectionalLight(0xffe2b2,4.2);key.position.set(-3,5,5);key.castShadow=true;scene.add(key);
  const fill=new THREE.DirectionalLight(0xcbdcff,2.1);fill.position.set(4,2,-3);scene.add(fill);
  const rim=new THREE.PointLight(0xffc77e,110,8,2);rim.position.set(0,1.2,-2.4);scene.add(rim);
  const ground=new THREE.Mesh(new THREE.CircleGeometry(2.3,64),new THREE.ShadowMaterial({opacity:.15}));ground.rotation.x=-Math.PI/2;ground.position.y=-1.35;ground.receiveShadow=true;scene.add(ground);
  controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.055;controls.minDistance=4.3;controls.maxDistance=10;controls.maxPolarAngle=Math.PI*.86;controls.autoRotate=true;controls.autoRotateSpeed=.62;
  buildModel();
  const resize=()=>{const r=canvas.parentElement.getBoundingClientRect();renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);camera.aspect=Math.max(1,r.width)/Math.max(1,r.height);camera.updateProjectionMatrix();};
  resize();resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas.parentElement);
  renderer.setAnimationLoop(()=>{if(controls)controls.update();renderer.render(scene,camera);});
  if(status)status.textContent='INTERACTIVE 3D · DRAG TO ROTATE';
  bindStudioControls();
 }catch(err){console.error('ZELLER Studio 3D could not initialize',err);if(status)status.textContent='3D PREVIEW UNAVAILABLE IN THIS BROWSER';el('studio-fallback').hidden=false;}
}
function updateModel(){if(!modelGroup)return;buildModel();}
function bindStudioControls(){
 document.querySelectorAll('[data-model]').forEach(btn=>btn.addEventListener('click',()=>{config.model=btn.dataset.model;document.querySelectorAll('[data-model]').forEach(b=>b.classList.toggle('active',b===btn));el('studio-model-name').textContent=models[config.model].name;el('studio-model-desc').textContent=models[config.model].desc;el('studio-model-eyebrow').textContent=models[config.model].eyebrow;updateModel();}));
 document.querySelectorAll('[data-metal]').forEach(btn=>btn.addEventListener('click',()=>{config.metal=btn.dataset.metal;document.querySelectorAll('[data-metal]').forEach(b=>b.classList.toggle('active',b===btn));updateModel();}));
 document.querySelectorAll('[data-crystal]').forEach(btn=>btn.addEventListener('click',()=>{config.crystal=btn.dataset.crystal;document.querySelectorAll('[data-crystal]').forEach(b=>b.classList.toggle('active',b===btn));updateModel();}));
 el('studio-temperature').addEventListener('change',e=>{config.temperature=e.target.value;updateModel();});
 el('studio-scale').addEventListener('input',e=>{config.scale=+e.target.value/100;el('studio-scale-value').textContent=e.target.value+'%';if(modelGroup)modelGroup.scale.setScalar(config.scale);});
 el('studio-position-x').addEventListener('input',e=>{config.x=(+e.target.value-50)/45*1.4;if(modelGroup)modelGroup.position.x=config.x;});
 el('studio-position-y').addEventListener('input',e=>{config.y=(50-+e.target.value)/50*1.3;if(modelGroup)modelGroup.position.y=config.y;});
 el('studio-room-upload').addEventListener('change',e=>{const file=e.target.files&&e.target.files[0];if(!file)return;if(!file.type.startsWith('image/')){alert('Choose a JPG, PNG or WEBP room photo.');return;}if(roomObjectUrl)URL.revokeObjectURL(roomObjectUrl);roomObjectUrl=URL.createObjectURL(file);const room=el('studio-room-photo');room.onload=()=>{room.hidden=false;el('studio-scene').classList.add('room-mode');};room.onerror=()=>{room.hidden=true;};room.src=roomObjectUrl;});
 el('studio-clear-room').addEventListener('click',()=>{if(roomObjectUrl)URL.revokeObjectURL(roomObjectUrl);roomObjectUrl=null;el('studio-room-photo').hidden=true;el('studio-room-upload').value='';el('studio-scene').classList.remove('room-mode');config.x=0;config.y=0;config.scale=1;el('studio-position-x').value=50;el('studio-position-y').value=50;el('studio-scale').value=100;el('studio-scale-value').textContent='100%';if(modelGroup){modelGroup.position.set(0,0,0);modelGroup.scale.setScalar(1);}});
 el('studio-reset-camera').addEventListener('click',()=>{camera.position.set(0,1.1,7.3);controls.target.set(0,.25,0);controls.update();config.x=0;config.y=0;config.scale=1;el('studio-position-x').value=50;el('studio-position-y').value=50;el('studio-scale').value=100;el('studio-scale-value').textContent='100%';if(modelGroup){modelGroup.position.set(0,0,0);modelGroup.scale.setScalar(1);}});
 el('studio-download').addEventListener('click',()=>{try{const canvasOut=document.createElement('canvas');canvasOut.width=renderer.domElement.width;canvasOut.height=renderer.domElement.height;const ctx=canvasOut.getContext('2d');ctx.fillStyle='#171421';ctx.fillRect(0,0,canvasOut.width,canvasOut.height);const room=el('studio-room-photo');if(!room.hidden)ctx.drawImage(room,0,0,canvasOut.width,canvasOut.height);ctx.drawImage(renderer.domElement,0,0);const a=document.createElement('a');a.download='zeller-3d-chandelier-preview.png';a.href=canvasOut.toDataURL('image/png');a.click();}catch(err){alert('The preview could not be exported. Please try again.');}});
 el('studio-request').addEventListener('click',()=>{const summary=[models[config.model].name,'Metal: '+config.metal,'Crystal: '+config.crystal,'Light: '+config.temperature,'Scale: '+Math.round(config.scale*100)+'%'].join(' · ');if(typeof window.enq==='function')window.enq('Chandelier Studio — '+summary);});
}
window.initChandelierStudio=initChandelierStudio;
window.addEventListener('hashchange',()=>{if(location.hash!=='#studio'&&renderer)renderer.setAnimationLoop(null);});
if(location.hash==='#studio')initChandelierStudio();