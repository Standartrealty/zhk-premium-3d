import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {SSAOPass} from 'three/addons/postprocessing/SSAOPass.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {buildFacade, streetEntrances, courtEntrances, footprint, courtBoundary, facadeSchedule, roofSchedule, roofOutline, geometryDimensions, elevationSpec} from './premium-facade.js?v=tz-20261203';
import {loadSky, loadReflectionAtlas, configureWindowReflections} from './premium-lighting.js?v=tz-20261203';
import {frameStreet, frameEye, frameOverview, frameElevation} from './premium-views.js?v=tz-20261203';
import {buildPromenade, promenadeGrade, terraceGrade} from './premium-promenade.js?v=tz-20261203';
const scene=new T.Scene();scene.background=new T.Color('#d5e0e8');scene.fog=new T.Fog('#c2d0dc',265,850);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;document.querySelector('#scene').appendChild(renderer.domElement);
const camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.1,1400);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.07;controls.maxPolarAngle=Math.PI/2;controls.minDistance=2.5;controls.maxDistance=900;controls.target.set(0,12,-1);
const pm=new T.PMREMGenerator(renderer);
const studio=new RoomEnvironment();
const ambient=pm.fromScene(studio,.055);
scene.environment=ambient.texture;
scene.environmentIntensity=.37;
studio.dispose();
pm.dispose();
const sun=new T.DirectionalLight('#fff3e2',2.65);
sun.position.set(-62,82,-43);
sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);
Object.assign(sun.shadow.camera,{left:-91,right:91,top:84,bottom:-89,near:1,far:256});
sun.shadow.bias=-.00017;
sun.shadow.normalBias=.042;
sun.shadow.radius=2.25;
scene.add(sun,sun.target);
const skyFill=new T.HemisphereLight('#dae9ff','#8a8371',.91);
const courtFill=new T.DirectionalLight('#e6eeff',.32);
courtFill.position.set(48,26,72);
scene.add(skyFill,courtFill);
const lightAssets=Promise.allSettled([loadSky(scene),loadReflectionAtlas()]);
let seed=14;function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}const mats={};
function material(name,color,roughness=.8,metalness=0){return mats[name]=new T.MeshStandardMaterial({color,roughness,metalness})}
function texture(kind,base,palette=[]){const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');q.fillStyle=base;q.fillRect(0,0,512,512);
 if(kind==='brick'){
    for(let row=0;row<32;row++){
        for(let column=-1;column<8;column++){
            const x=column*64+(row%2)*32, y=row*16;
            q.fillStyle=palette[Math.floor(rnd()*palette.length)];
            q.fillRect(x+1,y+1,62,14);
            q.fillStyle='#ffffff21';
            q.fillRect(x+1,y+1,62,1);
            q.fillStyle='#110a061f';
            q.fillRect(x+1,y+14,62,1);
        }
    }
    for(let i=0;i<10500;i++){
        q.fillStyle=rnd()<.53?'#2b201717':'#fff5dd19';
        q.fillRect(rnd()*512,rnd()*512,.65+rnd()*1.8,.55+rnd()*1.2);
    }
 }
 if(kind==='asphalt'){
     for(let i=0;i<31000;i++){
         q.fillStyle=rnd()<.5?'#a9aaa530':'#24242125';
         q.fillRect(rnd()*512,rnd()*512,.7+rnd()*2.3,.6+rnd()*1.6);
     }
 }
 if(kind==='stone'){for(let i=0;i<25000;i++){q.fillStyle=rnd()<.5?'#ffffff18':'#00000015';q.fillRect(rnd()*512,rnd()*512,1+rnd()*3,1+rnd()*3)}q.strokeStyle='#ffffff15';q.lineWidth=2;for(let y=0;y<512;y+=128){q.strokeRect(0,y,256,128);q.strokeRect(256,y,256,128)}}
 if(kind==='paving'){q.fillStyle='#b8b6ab';q.fillRect(0,0,512,512);for(let r=0;r<16;r++)for(let col=-1;col<9;col++){let n=157+Math.floor(rnd()*40);q.fillStyle=`rgb(${n+7},${n+4},${n})`;q.fillRect(col*64+(r%2)*32+1,r*32+1,62,30)}}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t}
function masonry(name, joint, colors, roughness=.89){
    const m=material(name,'#ffffff',roughness);
    m.map=texture('brick',joint,colors);
    return m;
}
const masonryRelief=document.createElement('canvas');
masonryRelief.width=masonryRelief.height=512;
const heightCanvas=masonryRelief.getContext('2d');
heightCanvas.fillStyle='#242424';
heightCanvas.fillRect(0,0,512,512);
for(let row=0;row<32;row++){
    for(let col=-1;col<8;col++){
        const x=col*64+(row%2)*32, y=row*16;
        const bevel=heightCanvas.createLinearGradient(x,y,x,y+16);
        bevel.addColorStop(0,'#515151');
        bevel.addColorStop(.16,'#a3a3a3');
        bevel.addColorStop(.83,'#a3a3a3');
        bevel.addColorStop(1,'#606060');
        heightCanvas.fillStyle=bevel;
        heightCanvas.fillRect(x+1.25,y+1.15,61.5,13.7);
    }
}
const masonryHeight=new T.CanvasTexture(masonryRelief);
masonryHeight.wrapS=masonryHeight.wrapT=T.RepeatWrapping;
masonryHeight.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);
const brick=masonry('FiredUmberBrick','#75645d',['#89523c','#a26647','#b47752','#8c513a','#be8058','#9b6044','#a86b49','#985c42']);
const roofingSeed=seed;
const roofing=material('RoofMembrane','#ffffff',.94);roofing.map=texture('asphalt','#54515f');
seed=roofingSeed;
const sand=masonry('SandBrick','#a88b68',['#b69564','#c5a374','#bea071','#cba773','#bf9d66','#cfad7c','#bb9b70']);
const pale=masonry('PaleCrownBrick','#a99b8a',['#e0d9c6','#e8e2d0','#d9d1be','#e9e3d3','#e3dcc8','#dcd5c3']);
const darkBase=masonry('GraphiteBrick','#4c4e50',['#44494d','#515359','#3b4046','#4b5056','#444951','#53565a'],.83);
const granite=material('granite','#e1e1dd');granite.map=texture('stone','#727779');
const planterStone=material('HonedPromenadeStone','#d0c9bb',.91);
const stepTactile=material('TactilePavers','#b3a998',.92);
const tactileCanvas=document.createElement('canvas');
tactileCanvas.width=tactileCanvas.height=64;
const tactilePattern=tactileCanvas.getContext('2d');
tactilePattern.fillStyle='#d4ccc0';
tactilePattern.fillRect(0,0,64,64);
for(let y=8;y<64;y+=16)for(let x=8;x<64;x+=16){
    tactilePattern.fillStyle='#aaa193';
    tactilePattern.beginPath();
    tactilePattern.arc(x+1,y+1,3.1,0,Math.PI*2);
    tactilePattern.fill();
    tactilePattern.fillStyle='#e8dfcf';
    tactilePattern.beginPath();
    tactilePattern.arc(x,y,2.3,0,Math.PI*2);
    tactilePattern.fill();
}
stepTactile.map=new T.CanvasTexture(tactileCanvas);
stepTactile.map.wrapS=stepTactile.map.wrapT=T.RepeatWrapping;
stepTactile.map.colorSpace=T.SRGBColorSpace;
const promenadeFoliage=['#4f6934','#6f873a','#819844','#a0ac52'].map((color,i)=>material('PromenadeLeaf'+i,color,.8));
const promenadeBlooms=['#ece8d2','#f7f3e3','#d8dbad'].map((color,i)=>material('PromenadeBloom'+i,color,.91));
const interior=material('RecessBacking','#282728',.94);
const graphite=material('graphite','#30383c',.58,.35);const frame=material('frame','#1b2429',.42,.55);const glass=new T.MeshPhysicalMaterial({color:'#647e8b',roughness:.18,metalness:.12,clearcoat:.65,clearcoatRoughness:.12});glass.envMapIntensity=.55;const warmGlass=material('litWindows','#a18d62',.36,.2);warmGlass.emissive=new T.Color('#ffd69a');warmGlass.emissiveIntensity=.02;const curtain=material('curtain','#b6b1a2');const timber=material('timber','#97704b',.72);const pavement=material('paving','#d2cbbf');pavement.map=texture('paving');const road=material('road','#62676b');road.map=texture('asphalt','#6a6d6e');const white=material('white','#e6e1d5');const grass=material('grass','#667446');const earth=material('earth','#4b4734');const leafM=[material('leaf0','#486438'),material('leaf1','#617c3e'),material('leaf2','#79914a'),material('leaf3','#8c9b58')];const flower=material('flower','#e4e4bd');const blue=material('play','#728994');const light=material('light','#fff6d7',.3);light.emissive=new T.Color('#ffe1a0');light.emissiveIntensity=.4;const bark=material('bark','#62503c');
function worldTexture(mat,scale,vertical=false,bump=0,heightMap=null){
 mat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 vTextureWorld;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
 vec4 texturePosition=vec4(transformed,1.0);
 #ifdef USE_INSTANCING
 texturePosition=instanceMatrix*texturePosition;
 #endif
 vTextureWorld=(modelMatrix*texturePosition).xyz;`);
 shader.fragmentShader='varying vec3 vTextureWorld;\n'+shader.fragmentShader;
 if(heightMap){
    shader.uniforms.detailHeight={value:heightMap};
    shader.fragmentShader='uniform sampler2D detailHeight;\n'+shader.fragmentShader;
 }
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
 vec3 worldN=abs(normalize(cross(dFdx(vTextureWorld),dFdy(vTextureWorld))));
 vec2 uvWorld=${vertical?'(worldN.z>worldN.x?vTextureWorld.xy:vTextureWorld.zy)':'vTextureWorld.xz'}*${scale};
 vec4 sampledDiffuseColor=texture2D(map,uvWorld);
 diffuseColor*=sampledDiffuseColor;
 ${heightMap?'diffuseColor.rgb *= .95 + .050*sin(vTextureWorld.x*.83+vTextureWorld.y*.71+vTextureWorld.z*.53) + .028*cos(vTextureWorld.y*1.95-vTextureWorld.z*.67);':''}
 #endif`);
 if(bump>0){
 shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 wn=abs(normalize(cross(dFdx(vTextureWorld),dFdy(vTextureWorld))));
 vec2 uvDetail=${vertical?'(wn.z>wn.x?vTextureWorld.xy:vTextureWorld.zy)':'vTextureWorld.xz'}*${scale};
 float relief=dot(texture2D(${heightMap?"detailHeight":"map"},uvDetail).rgb,vec3(.333));
 vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);
 vec3 ra=cross(py,normal),rb=cross(normal,px);
 float det=dot(px,ra);
 normal=normalize(normal-sign(det)*(dFdx(relief)*ra+dFdy(relief)*rb)*${bump.toFixed(4)});
 `);
 }
 };mat.customProgramCacheKey=()=>String(scale)+vertical+bump+Boolean(heightMap);
}
for(const m of [brick,sand,pale,darkBase]) worldTexture(m,.48,true,.011,masonryHeight);
worldTexture(granite,.5,true,.035);
worldTexture(pavement,.40,false,.005);
worldTexture(road,.24,false,.003);
worldTexture(stepTactile,6.25,false,.0014);
road.roughness=.97;
pavement.roughness=.91;
const paneTints=['#52636b','#637176','#536168','#77786d','#617379','#525e66','#606d70','#65747b'];
const windowMats=paneTints.map((color,i)=>new T.MeshPhysicalMaterial({
    color,roughness:.19+(i%4)*.039,metalness:.28,
    clearcoat:.65,clearcoatRoughness:.13,envMapIntensity:.83,
    transparent:true,opacity:.69+(i%5)*.048,
}));
const courtGlass=windowMats.map((mat,i)=>{
    const copy=mat.clone();
    copy.envMapIntensity=.94+(i%3)*.05;
    return copy;
});
const shopGlass=new T.MeshPhysicalMaterial({
    color:'#675e50',roughness:.25,metalness:.30,clearcoat:.55,
    envMapIntensity:.87,transparent:true,opacity:.72,
});
const drapery=['#d2c8b4','#a8a49a','#dedacf'].map((color,i)=>material('Drapery'+i,color,.92));
const streetReflectionMats=[...windowMats,glass,shopGlass];
const reflectiveMats=new Set([...streetReflectionMats,...courtGlass]);
const pools=new Map(),boxGeo=new T.BoxGeometry(1,1,1),cylGeo=new T.CylinderGeometry(1,1,1,12),sphereGeo=new T.SphereGeometry(1,16,10);const matrix=new T.Matrix4(),quat=new T.Quaternion();let objectCount=0;
const leafGeo=new T.BufferGeometry();
leafGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,-1,-.42,.08,-.40,.42,.08,-.4,-.48,.13,.25,.48,.13,.25,0,0,1,0,.18,0],3));
leafGeo.setIndex([0,1,6,0,6,2,1,3,6,2,6,4,3,5,6,4,6,5]);leafGeo.computeVertexNormals();
for(const m of [...leafM,...promenadeFoliage])m.side=T.DoubleSide;
const grassGeo=new T.BufferGeometry();grassGeo.setAttribute('position',new T.Float32BufferAttribute([-.025,0,0,.025,0,0,.018,.45,.06,-.018,.45,.06,0,1,.22],3));grassGeo.setIndex([0,1,2,0,2,3,3,2,4]);grassGeo.computeVertexNormals();
function leafSpray(mat,x,y,z,rx,ry,rz,n=75){for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,v=rnd()*2-1,rr=Math.sqrt(1-v*v);instance(leafGeo,mat,x+Math.cos(a)*rr*rx,y+v*ry,z+Math.sin(a)*rr*rz,.16,.16,.19,rnd()*3.14,rnd()*6.28,rnd()*2);}}
function grasses(x,z,r=.45,h=.6,y=.2){for(let i=0;i<45;i++){let a=rnd()*6.28,rr=Math.sqrt(rnd())*r;instance(grassGeo,leafM[i%4],x+Math.cos(a)*rr,y,z+Math.sin(a)*rr,1,h*(.5+rnd()*.8),1,0,a,0);}}
function instance(geo,mat,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){const key=geo.uuid+mat.uuid;let p=pools.get(key);if(!p){p={geo,mat,items:[]};pools.set(key,p)}quat.setFromEuler(new T.Euler(rx,ry,rz));matrix.compose(new T.Vector3(x,y,z),quat,new T.Vector3(sx,sy,sz));p.items.push(matrix.clone());objectCount++}
function box(mat,x,y,z,w,h,d,ry=0){instance(boxGeo,mat,x,y,z,w,h,d,0,ry)}function cyl(mat,x,y,z,r,h){instance(cylGeo,mat,x,y,z,r,h,r)}function ball(mat,x,y,z,rx,ry=rx,rz=rx){
 if((leafM.includes(mat)||promenadeFoliage.includes(mat))&&rx>.20){leafSpray(mat,x,y,z,rx,ry,rz,90);return;}
 if((mat===flower||promenadeBlooms.includes(mat))&&rx>.06){for(let i=0;i<12;i++){let a=i*2.4;instance(sphereGeo,mat,x+Math.cos(a)*rx*.7,y+(rnd()-.5)*ry,z+Math.sin(a)*rz*.7,.035,.025,.035);}return;}
 instance(sphereGeo,mat,x,y,z,rx,ry,rz)}
function rod(mat,a,b,r){const av=new T.Vector3(...a),bv=new T.Vector3(...b),dir=bv.clone().sub(av);const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize());matrix.compose(av.add(bv).multiplyScalar(.5),q,new T.Vector3(r,dir.length(),r));let key=cylGeo.uuid+mat.uuid;let p=pools.get(key);if(!p){p={geo:cylGeo,mat,items:[]};pools.set(key,p)}p.items.push(matrix.clone())}
function solid(mat,shape,y,depth,bevel=0){
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});
    geo.rotateX(-Math.PI/2);
    geo.translate(0,y,0);
    const mesh=new T.Mesh(geo,mat);
    mesh.castShadow=mesh.receiveShadow=true;
    scene.add(mesh);
    return mesh;
}
function polygon(mat,points,y,depth=.2){
    const shape=new T.Shape();
    points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));
    shape.closePath();
    return solid(mat,shape,y,depth);
}
function ellipse(mat,x,z,rx,rz,y=.12,depth=.1){const pts=[];for(let i=0;i<64;i++){const a=i*Math.PI/32;pts.push([x+rx*Math.cos(a),z+rz*Math.sin(a)])}return polygon(mat,pts,y,depth)}
// Site plinth and two connected residential wings, reconstructed from reference images.
const plot=[[-69,-72],[69,-72],[69,4],[39,4],[-37,44],[-69,44]];
polygon(white,plot,-1.6,1.6);
polygon(grass,plot,-.04,.12);
box(pavement,0,promenadeGrade-.08,-33.485,120,.16,16.03);
box(pavement,-62,.025,4.75,9,.16,92.5);
polygon(pavement,courtBoundary,.04,.12);
const terrain=material('SurroundingTerrain','#8e9582',.98);
const ground=new T.Mesh(new T.PlaneGeometry(1200,1200),terrain);
ground.rotation.x=-Math.PI/2;
ground.position.y=-.22;
ground.receiveShadow=true;
scene.add(ground);
// A continuous solid road through the bend, with a separate parking strip across the median.
polygon(road,[[-132.5,-56.5],[132.5,-56.5],[132.5,-41.5],[66,-41.5],[66,15],
    [58,15],[58,-41.5],[-132.5,-41.5]],-.25,.335);
box(road,0,-.0825,-64.2875,132,.335,14.575);
for(let x=-61;x<61;x+=1.25){
    box(granite,x,.139,-41.625,1.229,.144,.183);
}
for(let x=-54;x<56;x+=10.9){
    box(graphite,x,.090,-41.87,.48,.016,.29);
    for(let n=0;n<8;n++)box(granite,x-.192+n*.055,.104,-41.87,.018,.009,.248);
}
buildFacade(box,{brick,sand,pale,roofing,roofPolygon:polygon,granite:darkBase,graphite,frame,glass,shopGlass,windowMats,courtGlass,interior,drapery},terraceGrade+.012);
// The raised street promenade reaches the finished threshold of each entrance.
for(const x of streetEntrances){
 box(graphite,x,3.79,-25.85,4.48,.18,1.62);
 box(graphite,x,3.795,-26.644,4.46,.079,.036);
 box(light,x,3.690,-26.3,3.9,.02,.035);
}
function ramp(mat,x,width,start,end,bottom,top){
    const vertices=[];
    for(const [z,y] of [[start,bottom],[end,top]])for(const side of [-1,1])vertices.push(x+side*width/2,y,z);
    for(const z of [start,end])for(const side of [-1,1])vertices.push(x+side*width/2,promenadeGrade-.03,z);
    let geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setIndex([0,2,1,1,2,3, 0,4,2,2,4,6, 1,3,5,3,7,5, 0,1,4,1,5,4, 2,6,3,3,6,7]);
    geo=geo.toNonIndexed();
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,mat);
    mesh.castShadow=mesh.receiveShadow=true;
    scene.add(mesh);
}
function tree(x,z,h=6,s=1,y=0,canopy=leafM){cyl(bark,x,y+h*.35,z,.12*s,h*.70);for(let k=0;k<5;k++){const a=k*2.4;rod(bark,[x,y+h*.30,z],[x+Math.cos(a)*s,y+h*.75,z+Math.sin(a)*s],.065*s)}
 for(let i=0;i<36;i++){const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*1.65*s,cx=x+Math.cos(a)*r,cy=y+h*.70+rnd()*h*.25,cz=z+Math.sin(a)*r;
 if(i%3===0)rod(bark,[x,y+h*.57,z],[cx,cy,cz],.022*s);
 for(let j=0;j<68;j++)instance(leafGeo,canopy[(i+j)%canopy.length],cx+(rnd()-.5)*1.50*s,cy+(rnd()-.5)*1.30*s,cz+(rnd()-.5)*1.5*s,.11*s,.11*s,.16*s,rnd()*3.14,rnd()*6.28,rnd()*3.14);
 } }
const siteSeed=seed;
buildPromenade(streetEntrances,{box,solid,ramp,tree,grasses,ball,cyl,rnd},{
    pavement,stone:planterStone,tactile:stepTactile,earth,timber,graphite,light,blooms:promenadeBlooms,foliage:promenadeFoliage,
});
for(let x=-58;x<=58;x+=1.62){
    grasses(x,-40.75,.36,.50,promenadeGrade);
    ball(promenadeFoliage[0],x,.33,-40.74,.38,.27,.31);
    for(let i=0;i<4;i++)ball(promenadeBlooms[i%3],x+(i-1.5)*.112,.58+rnd()*.10,-40.74+(rnd()-.5)*.33,.072);
}
seed=siteSeed;
// Bollard lighting and alley trees away from entrance axes.
for(let x=-57;x<60;x+=9){cyl(graphite,x,.65,-38.4,.065,1.25);cyl(light,x,1.24,-38.4,.073,.16)}
for(let x=-58;x<60;x+=15)tree(x,-66,6,1.05);
// Parking bays, two-way roadway and detailed low-poly cars.
for(let x=-61;x<63;x+=3.05){box(white,x,.105,-61.8,.06,.015,5.6);box(white,x,.105,-56.9,2.8,.015,.06)}for(let x=-60;x<63;x+=7)box(white,x,.11,-49,3.0,.015,.07);
const carPaint=[material('carPearl','#e0dfd3',.27,.45),material('carCharcoal','#303c44',.25,.65),material('carBronze','#7b6d5c',.28,.5)];const tyre=material('tyre','#24292b');
function car(x,z,a=0,col=0){
 const g=new T.Group();g.position.set(x,.14,z);g.rotation.y=a;scene.add(g);
 const paint=new T.MeshPhysicalMaterial({color:carPaint[col].color,metalness:.55,roughness:.25,clearcoat:1,clearcoatRoughness:.1});
 const windowMat=new T.MeshPhysicalMaterial({color:'#34505c',metalness:.35,roughness:.10,clearcoat:1});
 function mesh(geo,mat,pos=[0,0,0],rot=[0,0,0]){const m=new T.Mesh(geo,mat);m.position.fromArray(pos);m.rotation.set(...rot);m.castShadow=m.receiveShadow=true;g.add(m);return m;}
 function rounded(mat,px,py,pz,w,h,d,r=.04){return mesh(new RoundedBoxGeometry(w,h,d,3,r),mat,[px,py,pz]);}
 function loft(profiles,mat){const verts=[],indices=[];const seg=20;
  for(const [zz,width,bottom,top] of profiles)for(let i=0;i<seg;i++){let t=i*Math.PI*2/seg;verts.push(width*Math.sign(Math.cos(t))*Math.pow(Math.abs(Math.cos(t)),.36),(top+bottom)/2+(top-bottom)/2*Math.sign(Math.sin(t))*Math.pow(Math.abs(Math.sin(t)),.5),zz);}
  for(let j=0;j<profiles.length-1;j++)for(let i=0;i<seg;i++){const k=j*seg+i,l=j*seg+(i+1)%seg;indices.push(k,l,k+seg,l,l+seg,k+seg);}const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setIndex(indices);geom.computeVertexNormals();mesh(geom,mat);
 }
 loft([[-2.12,.65,.37,.65],[-1.95,.84,.28,.78],[-1.35,.91,.25,.88],[-.6,.92,.25,.91],[.7,.91,.25,.83],[1.6,.86,.33,.73],[2.1,.69,.43,.63]],paint);
 loft([[-1.38,.70,.82,.90],[-.88,.75,.84,1.34],[-.60,.72,.86,1.46],[.45,.68,.84,1.43],[1.12,.73,.80,.85]],windowMat);
 rounded(paint,-.0,1.47,-.11,1.28,.065,1.18,.025);
 for(let side of [-1,1]){
  rounded(paint,side*.745,1.13,-.08,.045,.59,.065,.016);
  rounded(paint,side*.87,.73,-.05,.025,.18,2.4,.01);
  rounded(graphite,side*.82,.33,0,.09,.11,2.42,.022);
  rounded(paint,side*.96,.99,.82,.24,.11,.18,.04);
  rounded(graphite,side*.872,.87,-.52,.09,.025,.17,.01);
  rounded(light,side*.60,.66,2.05,.45,.12,.08,.025);
  rounded(new T.MeshStandardMaterial({color:'#9c2b20',roughness:.25}),side*.63,.71,-2.02,.42,.1,.07,.02);
  for(let zz of [-1.34,1.34]){
   mesh(new T.TorusGeometry(.27,.085,10,28),tyre,[side*.88,.36,zz],[0,Math.PI/2,0]);
   mesh(new T.CylinderGeometry(.23,.23,.12,32),granite,[side*.92,.36,zz],[0,0,Math.PI/2]);
   mesh(new T.CylinderGeometry(.08,.08,.13,20),graphite,[side*.95,.36,zz],[0,0,Math.PI/2]);
   for(let k=0;k<5;k++){const t=k*Math.PI*2/5;const spoke=rounded(granite,side*.99,.36+Math.sin(t)*.12,zz+Math.cos(t)*.12,.025,.04,.19,.008);spoke.rotation.x=-t;}
  }
 }
 rounded(graphite,0,.47,2.10,.84,.14,.035,.02);rounded(white,0,.57,2.12,.38,.09,.012,.005);
}
for(let i of [0,3,6,9,14,18,23,28,34,39])car(-59+i*3.05,-61.8,0,i%3);car(4,-47.2,Math.PI/2,1);car(41,-51.4,-Math.PI/2,0);
// Only the marked half of the court belongs to this project. The boundary follows
// the diagonal between the ends of the unequal returns; no invented far parking/garage.
polygon(grass,courtBoundary,.115,.05);
const courtPathClearances=[];
function curvePath(points,width,mat,y=.235,border=true){
    const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,y,z)));
    const samples=Math.max(22,Math.ceil(curve.getLength()*2.4));
    const pts=curve.getSpacedPoints(samples);
    courtPathClearances.push({points:pts,radiusSquared:(width/2+.44)**2});
    const vertices=[],indices=[],sides=[[],[]];
    for(let i=0;i<pts.length;i++){
        const t=curve.getTangentAt(i/samples);
        const normal=new T.Vector3(-t.z,0,t.x).normalize().multiplyScalar(width/2);
        for(const [j,sign] of [-1,1].entries()){
            const x=pts[i].x+normal.x*sign,z=pts[i].z+normal.z*sign;
            vertices.push(x,y,z);
            sides[j].push([x,z]);
        }
        if(i<samples){
            const k=i*2;
            indices.push(k,k+1,k+2,k+1,k+3,k+2);
        }
    }
    // The two sides of the ribbon reach the underlying court paving as the path crosses the lawn.
    for(const [side,row] of sides.entries()){
        const offset=vertices.length/3;
        for(const [x,z] of row)vertices.push(x,y,z,x,.094,z);
        for(let i=1;i<row.length;i++){
            const k=offset+(i-1)*2;
            if(side===0)indices.push(k,k+2,k+1,k+1,k+2,k+3);
            else indices.push(k,k+1,k+2,k+1,k+3,k+2);
        }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const surface=new T.Mesh(geo,mat);
    surface.receiveShadow=true;
    scene.add(surface);
    if(border){
        for(const row of sides){
            for(let i=1;i<row.length;i++){
                const [x,z]=row[i-1],[u,v]=row[i];
                box(granite,(x+u)/2,y+.011,(z+v)/2,Math.hypot(u-x,v-z),.044,.117,-Math.atan2(v-z,u-x));
            }
        }
    }
}
function bench(x,z,a=0){for(let i=0;i<5;i++)box(timber,x, .71,z+(i-2)*.10,2.4,.09,.085,a);for(let s of [-1,1]){box(graphite,x+s*.88,.40,z,.10,.60,.50,a)}for(let i=0;i<3;i++)box(timber,x,1.0+i*.12,z+.29,2.4,.09,.07,a)}

curvePath([[-34,-3.9],[-16,-3],[8,-3],[34,-3.9]],2.6,pavement);
curvePath([[-34,-3.9],[-33,10],[-33,28],[-34,36]],2.4,pavement);
curvePath([[-34,30],[-20,22],[-3,14],[16,6],[34,-2]],2.5,pavement);
for(const {center:[x,z],normal:[nx,nz]} of courtEntrances){
 const end=nx===1?[-33,z]:nx===-1?[34,z]:[x,-3];
 curvePath([[x+nx*.55,z+nz*.55],[x+nx*2,z+nz*2],end],1.7,pavement,.235,false);
}
function deck(x,z,rx,rz){ellipse(timber,x,z,rx,rz,.22,.12);for(let xx=x-rx;xx<x+rx;xx+=.22){const dd=rz*Math.sqrt(Math.max(0,1-((xx-x)/rx)**2));box(timber,xx,.37,z,.18,.06,dd*2)}}
// One primary island and a smaller lounge stay clear of the diagonal boundary.
deck(-21,11,9.3,6.6);ellipse(blue,-21,11,8.2,5.5,.41,.08);
deck(6,5,5.8,3.8);ellipse(blue,6,5,4.7,2.8,.41,.08);
for(const x of [-24,-20])for(const z of [9,13])box(timber,x,1.9,z,.15,3,.15);
box(timber,-22,2.9,11,4.4,.15,4.3);
for(let i=0;i<6;i++)rod(graphite,[-24,.7+i*.36,9],[-24,.7+i*.36,13],.035);
const slide=new T.Mesh(new T.BoxGeometry(4.5,.09,1),granite);slide.position.set(-18,1.6,11);slide.rotation.z=-.55;scene.add(slide);
for(const x of [-26,-22]){rod(timber,[x,.55,16],[x+1,3.4,15],.09);rod(timber,[x+2,.55,16],[x+1,3.4,15],.09);}
rod(timber,[-25,3.4,15],[-21,3.4,15],.10);
for(const x of [-24,-22.3]){for(const dx of [-.38,.38])rod(graphite,[x+dx,3.35,15],[x+dx,1,15],.016);box(timber,x,1,15,.88,.09,.4);}
for(const [x,z] of [[-29,23],[-12,18],[8,10],[22,2]]){deck(x,z,2.1,1);bench(x,z);cyl(graphite,x+2.5,.55,z,.12,1);cyl(light,x+2.5,1.07,z,.13,.1);}
for(const [x,z,r,start,end] of [[-21,11,10,.2,1.7],[6,5,6.7,-1.4,.6]])for(let a=start;a<end;a+=.045){const h=1.1+.3*Math.sin(a*2);box(timber,x+r*Math.cos(a),.5+h/2,z+r*.67*Math.sin(a),.08,h,.10,-a);}
function insideCourt(x,z,margin=0){return x>-36.4+margin&&x<36.9-margin&&z>-6.1+margin&&z<19.5863574-.544338336*x-margin;}
for(let i=0;i<360;i++){
 const x=-36+rnd()*72,z=-5+rnd()*42;
 if(!insideCourt(x,z,2))continue;
 if([[-21,11,11],[6,5,7]].some(([u,v,r])=>Math.hypot(x-u,z-v)<r))continue;
 if(courtPathClearances.some(path=>path.points.some(p=>(x-p.x)**2+(z-p.z)**2<path.radiusSquared)))continue;
 grasses(x,z,.32,.3+rnd()*.35,.164);
}
for(const [x,z] of [[-33,-3],[-17,-3],[-2,-3],[15,-3],[30,-3],[-34,9],[-34,24],[-29,30],[-13,23],[4,15],[24,3]])tree(x,z,5.3+rnd()*1.4,.90+rnd()*.2);
// Light, low diagonal enclosure, no landscaping beyond the selected plot.
const ca=[-36.2,39],cb=[36.7,-.7];const clen=Math.hypot(cb[0]-ca[0],cb[1]-ca[1]);
for(let u=0;u<=clen;u+=.42){const t=u/clen;box(timber,ca[0]+(cb[0]-ca[0])*t,.8,ca[1]+(cb[1]-ca[1])*t,.065,1.25,.075);}
for(let u=0;u<=clen;u+=3){const t=u/clen;cyl(graphite,ca[0]+(cb[0]-ca[0])*t,.83,ca[1]+(cb[1]-ca[1])*t,.047,1.5);}
// Instanced windows, paving and vegetation share geometry. Glass leaves the shadow map clear.
for(const {geo,mat,items} of pools.values()){
    const mesh=new T.InstancedMesh(geo,mat,items.length);
    items.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
    mesh.castShadow=!reflectiveMats.has(mat)&&mat!==warmGlass;
    mesh.receiveShadow=true;
    mesh.computeBoundingSphere();
    scene.add(mesh);
}
// Correct handedness from the user's marked overview: long return on the right.
// Reflect the completed site once so facades, roof fittings, court and plot remain
// registered to each other. Lights and cameras stay outside this group.
const siteRoot=new T.Group();siteRoot.name='Premium-long-right-short-left';
for(const child of [...scene.children])if(child.isMesh||child.isGroup)siteRoot.add(child);
siteRoot.scale.x=-1;
scene.add(siteRoot);
siteRoot.updateMatrixWorld(true);
const mirroredPoints=points=>points.map(([x,z])=>[-x,z]).reverse();
const worldRoof={
 large:roofSchedule.large.map(f=>({...f,x:-f.x,returnSide:-f.returnSide})),
 low:roofSchedule.low.map(([x,...rest])=>[-x,...rest]),
};
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
const [skyAsset,reflectionAsset]=await lightAssets;
configureWindowReflections(streetReflectionMats,courtGlass,
    reflectionAsset.status==='fulfilled'?reflectionAsset.value:null,
    skyAsset.status==='fulfilled'?skyAsset.value:null);
const composer=new EffectComposer(renderer);
composer.addPass(new RenderPass(scene,camera));
const ao=new SSAOPass(scene,camera,innerWidth,innerHeight,12);
ao.kernelRadius=4;
ao.minDistance=.0005;
ao.maxDistance=.032;
composer.addPass(ao);
composer.addPass(new OutputPass());

const target=new T.Vector3();
const canvas=renderer.domElement;
const navigation=document.querySelector('.views');
const buttons=[...navigation.querySelectorAll('button')];
let activeView='street',walk=false,yaw=0,pitch=0,gesture=null,dirty=true;

function selectView(view){
    activeView=view;
    walk=false;
    controls.enabled=true;
    const damping=controls.enableDamping;
    controls.enableDamping=false;
    controls.update();
    camera.clearViewOffset();
    if(view==='overview')frameOverview(camera,target);
    else if(view==='elevation')frameElevation(camera,target);
    else if(view==='street')frameStreet(camera,target,innerWidth,innerHeight);
    else frameEye(camera,target,view,streetEntrances[3],innerWidth,innerHeight);
    controls.target.copy(target);
    controls.update();
    controls.enableDamping=damping;
    setDepthRange();
    camera.updateMatrixWorld(true);
    for(const button of buttons){
        button.setAttribute('aria-pressed',String(button.dataset.view===view));
    }
    dirty=true;
}
function overview(){selectView('overview');}

function setDepthRange(){
    // The old eye-level near plane lost precision when the camera orbited well above the site.
    const near=walk?.15:T.MathUtils.clamp(camera.position.distanceTo(controls.target)*.012,.24,8);
    if(Math.abs(camera.near-near)<.0001)return;
    camera.near=near;
    camera.updateProjectionMatrix();
}

for(const button of buttons){
    button.addEventListener('click',()=>selectView(button.dataset.view));
}

const raycaster=new T.Raycaster();
function enterAt(x,z){
    walk=true;
    controls.enabled=false;
    camera.clearViewOffset();
    camera.position.set(x,1.75,z);
    camera.fov=65;
    setDepthRange();
    camera.updateProjectionMatrix();
    yaw=z<-25?Math.PI:.25;
    pitch=.12;
    for(const button of buttons)button.setAttribute('aria-pressed','false');
    look();
}
function look(){
    camera.quaternion.setFromEuler(new T.Euler(pitch,yaw,0,'YXZ'));
    dirty=true;
}
function stepIntoScene(e){
    if(walk){overview();return;}
    const b=canvas.getBoundingClientRect();
    camera.updateMatrixWorld(true);
    raycaster.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),camera);
    raycaster.near=camera.near;
    const hit=raycaster.intersectObjects(scene.children,true)[0];
    if(hit&&hit.point.y<1.4&&Math.abs(hit.point.x)<66&&hit.point.z>-67&&hit.point.z<64){
        enterAt(hit.point.x,hit.point.z);
    }
}
// The mobile handler recognises taps that stay close together without interfering with orbit and pinch.
canvas.addEventListener('dblclick',event=>{if(!event.sourceCapabilities?.firesTouchEvents)stepIntoScene(event);});
let touchStart=null;
let previousTap=null;
canvas.addEventListener('pointerdown',event=>{
    if(event.pointerType==='touch'){
        touchStart=touchStart?{...touchStart,moved:true}:{id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
    }
    if(walk){
        gesture={id:event.pointerId,x:event.clientX,y:event.clientY};
        canvas.setPointerCapture(event.pointerId);
    }
});
canvas.addEventListener('pointermove',event=>{
    if(touchStart?.id===event.pointerId&&Math.hypot(touchStart.x-event.clientX,touchStart.y-event.clientY)>10)touchStart.moved=true;
    if(!walk||gesture?.id!==event.pointerId)return;
    yaw-=(event.clientX-gesture.x)*.0035;
    pitch=T.MathUtils.clamp(pitch-(event.clientY-gesture.y)*.0035,-1.48,1.48);
    gesture={id:event.pointerId,x:event.clientX,y:event.clientY};
    look();
});
canvas.addEventListener('pointerup',event=>{
    if(touchStart?.id===event.pointerId){
        if(!touchStart.moved){
            const now=performance.now();
            if(previousTap&&now-previousTap.time<325&&Math.hypot(event.clientX-previousTap.x,event.clientY-previousTap.y)<21){
                stepIntoScene(event);
                previousTap=null;
            }else previousTap={x:event.clientX,y:event.clientY,time:now};
        }else previousTap=null;
        touchStart=null;
    }
    if(gesture?.id===event.pointerId)gesture=null;
});
canvas.addEventListener('pointercancel',()=>{gesture=null;touchStart=null;previousTap=null;});
canvas.addEventListener('wheel',()=>{if(walk)overview();},{passive:true});
addEventListener('keydown',event=>{if(event.key==='Escape')overview();});
addEventListener('resize',()=>{
    camera.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight);
    composer.setSize(innerWidth,innerHeight);
    if(!walk)selectView(activeView);
    dirty=true;
});
controls.addEventListener('change',()=>{dirty=true;});
selectView('street');
navigation.hidden=false;
document.querySelector('.loading').hidden=true;
window.premiumReady=true;
const audit=document.createElement('script');audit.id='premium-reference-audit';audit.type='application/json';
audit.textContent=JSON.stringify({
 orientation:{longWing:'right',shortWing:'left',siteMirrorX:true},
 footprint:mirroredPoints(footprint),courtBoundary:mirroredPoints(courtBoundary),
 roofOutline:mirroredPoints(roofOutline),geometryDimensions,
 facades:facadeSchedule.map(e=>({...e,from:[-e.from[0],e.from[1]],to:[-e.to[0],e.to[1]]})),
 roof:worldRoof,elevationSpec,commercialDesignPreserved:true,
});document.body.appendChild(audit);
let last=0;
function animate(time){
    requestAnimationFrame(animate);
    if(time-last<30)return;
    last=time;
    if(!walk)controls.update();
    if(dirty){
        setDepthRange();
        const uniforms=ao.ssaoMaterial.uniforms;
        uniforms.cameraNear.value=camera.near;
        uniforms.cameraProjectionMatrix.value.copy(camera.projectionMatrix);
        uniforms.cameraInverseProjectionMatrix.value.copy(camera.projectionMatrixInverse);
        composer.render();
        dirty=false;
    }
}
requestAnimationFrame(animate);
