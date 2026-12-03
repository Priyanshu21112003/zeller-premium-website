(()=>{
 const $=(s,r=document)=>r.querySelector(s);
 let roomUrl=null, roomReady=false, dragging=false, offset={x:0,y:0};
 const state={style:'cascade',crystal:'clear',finish:'gold',size:38,x:50,y:53,temp:'warm'};
 const finishes={gold:['#f4d27d','#b77a22','#fff0b5'],chrome:['#f4f7fa','#788897','#dbe5ed'],bronze:['#c99a69','#75452b','#e8c69a'],black:['#77727b','#25232a','#b9b1a6']};
 const crystals={clear:['#ffffff','#a9c6d7','#f3fbff'],champagne:['#fff0c3','#b98c52','#f7dba3'],smoke:['#c4c9d5','#596174','#dfe3ec'],rose:['#ffe0e8','#ba8496','#fff1f4']};
 const labels={style:{cascade:'Crystal cascade',tiered:'Classic tiered',ring:'Modern halo',sputnik:'Sculptural sputnik'},crystal:{clear:'Clear crystal',champagne:'Champagne',smoke:'Smoked crystal',rose:'Rose crystal'},finish:{gold:'Warm gold',chrome:'Polished chrome',bronze:'Antique bronze',black:'Midnight black'},temp:{warm:'Warm white · 2700K',neutral:'Neutral · 4000K',cool:'Cool white · 5000K'}};
 function drop(x,y,s){return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 -9 L-11 6 L0 32 L11 6 Z" fill="url(#crystal)" stroke="'+crystals[state.crystal][1]+'" stroke-opacity=".55" stroke-width="1.3"/><path d="M0 -8 L0 30 M-10 6 L10 6" stroke="#fff" stroke-opacity=".8" stroke-width="1.5"/><circle cy="-11" r="3" fill="url(#metal)"/></g>';}
 function arm(d){return '<path d="'+d+'" fill="none" stroke="url(#metal)" stroke-width="9" stroke-linecap="round"/><path d="'+d+'" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>';}
 function bulb(x,y){var col=state.temp==='warm'?'#ffe2a0':state.temp==='neutral'?'#f5f6ed':'#dcecff';return '<g transform="translate('+x+' '+y+')"><path d="M-11 0 Q-12 -18 0 -19 Q12 -18 11 0Z" fill="'+col+'"/><path d="M-7 3 H7" stroke="url(#metal)" stroke-width="5"/></g>';}
 function svgMarkup(){
  var m=finishes[state.finish],c=crystals[state.crystal],d='';
  var defs='<defs><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+m[2]+'"/><stop offset=".42" stop-color="'+m[0]+'"/><stop offset="1" stop-color="'+m[1]+'"/></linearGradient><linearGradient id="crystal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+c[0]+'" stop-opacity=".96"/><stop offset=".5" stop-color="'+c[1]+'" stop-opacity=".62"/><stop offset="1" stop-color="'+c[2]+'" stop-opacity=".9"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="8"/></filter></defs>';
  if(state.style==='cascade'){
   d+=arm('M240 168 C165 158 128 198 92 235 M240 168 C315 158 352 198 388 235 M240 182 C175 205 166 255 142 298 M240 182 C305 205 314 255 338 298');
   d+='<ellipse cx="240" cy="215" rx="122" ry="39" fill="none" stroke="url(#metal)" stroke-width="8"/>';
   for(var i=0;i<15;i++){var x=102+i*19,y=240+Math.sin(i/14*Math.PI)*55;d+=drop(x,y,.8+(i%3)*.08);}
   for(var j=0;j<13;j++)d+=drop(135+j*17.5,306+(j%2)*18,.78);
   for(var k=0;k<9;k++)d+=drop(168+k*18,371+(k%2)*13,.72);
   [[92,224],[388,224],[142,287],[338,287]].forEach(function(p){d+=bulb(p[0],p[1]);});
  }else if(state.style==='tiered'){
   d+='<ellipse cx="240" cy="215" rx="148" ry="30" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="240" cy="300" rx="118" ry="25" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="240" cy="378" rx="82" ry="19" fill="none" stroke="url(#metal)" stroke-width="7"/>';
   for(var a=0;a<18;a++){var t=a*Math.PI*2/18;d+=drop(240+148*Math.cos(t),220+30*Math.sin(t),.78);}
   for(var b=0;b<15;b++){var u=b*Math.PI*2/15;d+=drop(240+118*Math.cos(u),305+25*Math.sin(u),.75);}
   for(var q=0;q<11;q++){var v=q*Math.PI*2/11;d+=drop(240+82*Math.cos(v),382+19*Math.sin(v),.72);}
   for(var z=0;z<8;z++){var w=z*Math.PI/4;d+=bulb(240+112*Math.cos(w),196+22*Math.sin(w));}
  }else if(state.style==='ring'){
   d+='<ellipse cx="240" cy="248" rx="154" ry="35" fill="none" stroke="url(#metal)" stroke-width="13"/><ellipse cx="240" cy="342" rx="112" ry="26" fill="none" stroke="url(#metal)" stroke-width="10"/>';
   for(var r=0;r<22;r++){var aa=r*Math.PI*2/22,xx=240+154*Math.cos(aa),yy=248+35*Math.sin(aa);d+='<path d="M'+xx+' '+(yy+2)+' v34" stroke="url(#metal)" stroke-width="2"/>'+drop(xx,yy+43,.65);}
   for(var s=0;s<15;s++){var ab=s*Math.PI*2/15;d+=drop(240+112*Math.cos(ab),342+26*Math.sin(ab)+36,.7);}
   for(var n=0;n<8;n++){var ac=n*Math.PI/4;d+=bulb(240+128*Math.cos(ac),208+29*Math.sin(ac));}
  }else{
   d+='<circle cx="240" cy="252" r="34" fill="url(#metal)"/>';
   for(var h=0;h<12;h++){var ad=h*Math.PI*2/12,x1=240+28*Math.cos(ad),y1=252+28*Math.sin(ad),x2=240+152*Math.cos(ad),y2=252+152*Math.sin(ad);d+='<path d="M'+x1+' '+y1+' L'+x2+' '+y2+'" stroke="url(#metal)" stroke-width="7" stroke-linecap="round"/><circle cx="'+x2+'" cy="'+y2+'" r="12" fill="url(#metal)"/>'+drop(x2,y2+15,.72);}
   d+='<circle cx="240" cy="252" r="15" fill="url(#crystal)" stroke="#fff" stroke-opacity=".65"/>';
  }
  var glow=state.temp==='warm'?'#ffd98a':'#d9e7ff';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="560" viewBox="0 0 480 560">'+defs+'<g opacity=".2" filter="url(#glow)" fill="'+glow+'"><ellipse cx="240" cy="310" rx="120" ry="150"/></g><path d="M240 0 V118" stroke="url(#metal)" stroke-width="8"/><path d="M212 12 Q240 0 268 12 L260 31 H220Z" fill="url(#metal)"/><path d="M240 118 V162" stroke="url(#metal)" stroke-width="7"/><path d="M202 162 Q240 138 278 162 L268 184 H212Z" fill="url(#metal)"/>'+d+'<path d="M218 150 Q240 132 262 150" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="2"/></svg>';
 }
 function svgUrl(){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgMarkup());}
 function refresh(){var lamp=$('#studio-lamp');if(!lamp)return;lamp.src=svgUrl();lamp.style.width=state.size+'%';lamp.style.left=state.x+'%';lamp.style.top=state.y+'%';['style','crystal','finish','temp'].forEach(function(k){var el=$('#studio-'+k+'-value');if(el)el.textContent=labels[k][state[k]];});var sz=$('#studio-size-value');if(sz)sz.textContent=state.size+'%';}
 function initStudio(){
  var root=$('#studio-app');if(!root||root.dataset.ready==='1')return;root.dataset.ready='1';
  var file=$('#studio-upload'),dropzone=$('#studio-drop'),room=$('#studio-room'),placeholder=$('#studio-placeholder'),lamp=$('#studio-lamp'),stage=$('#studio-stage');
  function loadRoom(fileObj){if(!fileObj||!fileObj.type.startsWith('image/'))return;if(fileObj.size>18*1024*1024){alert('Please use a room photo smaller than 18 MB.');return;}if(roomUrl)URL.revokeObjectURL(roomUrl);roomUrl=URL.createObjectURL(fileObj);room.onload=function(){roomReady=true;room.hidden=false;placeholder.hidden=true;lamp.hidden=false;refresh();};room.onerror=function(){roomReady=false;room.hidden=true;placeholder.hidden=false;lamp.hidden=true;};room.src=roomUrl;}
  file.addEventListener('change',function(){loadRoom(file.files&&file.files[0]);});
  ['dragenter','dragover'].forEach(function(e){dropzone.addEventListener(e,function(ev){ev.preventDefault();dropzone.classList.add('is-over');});});
  ['dragleave','drop'].forEach(function(e){dropzone.addEventListener(e,function(ev){ev.preventDefault();dropzone.classList.remove('is-over');});});
  dropzone.addEventListener('drop',function(ev){var f=ev.dataTransfer.files&&ev.dataTransfer.files[0];if(f)loadRoom(f);});
  [['style','studio-style'],['crystal','studio-crystal'],['finish','studio-finish'],['temp','studio-temp']].forEach(function(pair){$('#'+pair[1]).addEventListener('change',function(ev){state[pair[0]]=ev.target.value;refresh();});});
  $('#studio-size').addEventListener('input',function(ev){state.size=+ev.target.value;refresh();});
  $('#studio-reset').addEventListener('click',function(){Object.assign(state,{style:'cascade',crystal:'clear',finish:'gold',size:38,x:50,y:53,temp:'warm'});$('#studio-style').value=state.style;$('#studio-crystal').value=state.crystal;$('#studio-finish').value=state.finish;$('#studio-temp').value=state.temp;$('#studio-size').value=state.size;refresh();});
  lamp.addEventListener('pointerdown',function(ev){if(!roomReady)return;dragging=true;var r=stage.getBoundingClientRect();offset.x=ev.clientX-r.left-state.x/100*r.width;offset.y=ev.clientY-r.top-state.y/100*r.height;lamp.setPointerCapture(ev.pointerId);});
  lamp.addEventListener('pointermove',function(ev){if(!dragging)return;var r=stage.getBoundingClientRect();state.x=Math.max(12,Math.min(88,(ev.clientX-r.left-offset.x)/r.width*100));state.y=Math.max(12,Math.min(88,(ev.clientY-r.top-offset.y)/r.height*100));refresh();});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(e){lamp.addEventListener(e,function(){dragging=false;});});
  $('#studio-download').addEventListener('click',function(){
   if(!roomReady){alert('Upload a room photo first.');return;}var img=new Image();img.onload=function(){
    var box=stage.getBoundingClientRect(),scale=Math.min(1,2600/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.round(img.naturalWidth*scale),h=Math.round(img.naturalHeight*scale),canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    var ctx=canvas.getContext('2d'),cover=Math.max(w/img.naturalWidth,h/img.naturalHeight),dw=img.naturalWidth*cover,dh=img.naturalHeight*cover;ctx.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);
    var overlay=new Image(),svgW=box.width*state.size/100*(w/box.width),svgH=svgW*560/480,cx=state.x/100*w,cy=state.y/100*h;overlay.onload=function(){ctx.drawImage(overlay,cx-svgW/2,cy-svgH/2,svgW,svgH);var a=document.createElement('a');a.download='zeller-chandelier-visualisation.png';a.href=canvas.toDataURL('image/png');a.click();};overlay.src=svgUrl();
   };img.src=roomUrl;
  });
  $('#studio-request').addEventListener('click',function(){if(!roomReady){alert('Upload a room photo before requesting this design.');return;}var summary=[labels.style[state.style],labels.crystal[state.crystal],labels.finish[state.finish],labels.temp[state.temp],'Scale '+state.size+'%'].join(' · ');if(typeof window.enq==='function')window.enq('Chandelier Studio: '+summary);});
  refresh();
 }
 window.initStudio=initStudio;
 if(location.hash==='#studio')initStudio();
})();