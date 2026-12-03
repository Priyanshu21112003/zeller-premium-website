const ZELLER_MODELS = {
  aurelia: {
    name: 'Classic Room Reference',
    eyebrow: 'THE INSTALLED ROOM REFERENCE',
    description: 'A traditional crystal chandelier shown in a finished residence.',
    image: 'assets/studio/catalogue/aurelia-room-reference.webp',
    roomReference: true
  },
  regency: {
    name: 'Regency',
    eyebrow: 'THE ORNATE CRYSTAL CHANDELIER',
    description: 'An ornate gold chandelier with candle lights, fine crystal drops and a traditional silhouette.',
    image: 'assets/studio/catalogue/regency-crystal.webp',
    roomReference: false
  },
  empire: {
    name: 'Empire Cascade',
    eyebrow: 'THE TALL CRYSTAL CASCADE',
    description: 'A dramatic cascading crystal form with a high-gloss central body and layered crystal tiers.',
    image: 'assets/studio/catalogue/empire-cascade.webp',
    roomReference: false
  }
};

const ZELLER_FINISHES = {
  gold: { label: 'Gold', mode: 'gold' },
  chrome: { label: 'Polished chrome', mode: 'chrome' },
  bronze: { label: 'Antique bronze', mode: 'bronze' },
  black: { label: 'Midnight black', mode: 'black' }
};
const ZELLER_CRYSTALS = {
  clear: { label: 'Clear', tint: null },
  champagne: { label: 'Champagne', tint: [250, 220, 170] },
  smoke: { label: 'Smoked crystal', tint: [150, 164, 185] },
  rose: { label: 'Rose crystal', tint: [246, 190, 207] }
};
const ZELLER_LIGHTS = {
  warm: { label: 'Warm white · 2700K', glow: 'rgba(255,190,105,.26)' },
  neutral: { label: 'Neutral white · 4000K', glow: 'rgba(245,241,226,.18)' },
  cool: { label: 'Cool white · 5000K', glow: 'rgba(181,211,255,.22)' }
};

let zellerStudioState = {
  model: 'regency', finish: 'gold', crystal: 'clear', light: 'warm',
  scale: 100, x: 50, y: 44, angle: 0,
  roomUrl: null, image: null, imageLoaded: false, dragging: false, startX: 0, startY: 0
};

function studioEl(id) { return document.getElementById(id); }

function studioRgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > .5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }
  return [h, s, l];
}

function studioHslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  let r, g, b;
  if (s === 0) r = g = b = l;
  else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1/6) return p + (q-p)*6*t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q-p)*(2/3-t)*6;
      return p;
    };
    const q = l < .5 ? l*(1+s) : l+s-l*s;
    const p = 2*l-q;
    r = hue2rgb(p,q,h+1/3); g = hue2rgb(p,q,h); b = hue2rgb(p,q,h-1/3);
  }
  return [Math.round(r*255), Math.round(g*255), Math.round(b*255)];
}

function studioRecolour(sourceImage) {
  const canvas = document.createElement('canvas');
  canvas.width = sourceImage.naturalWidth; canvas.height = sourceImage.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(sourceImage, 0, 0);
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = frame.data;
  const metal = zellerStudioState.finish;
  const crystalTone = ZELLER_CRYSTALS[zellerStudioState.crystal].tint;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i+3] < 8) continue;
    const [h, s, l] = studioRgbToHsl(data[i], data[i+1], data[i+2]);
    let rr = data[i], gg = data[i+1], bb = data[i+2];
    const isWarmMetal = h >= 12 && h <= 62 && s > .16 && l > .10 && l < .88;
    if (isWarmMetal) {
      let targetHue = h, targetSat = s, targetLight = l;
      if (metal === 'chrome') { targetHue = 208; targetSat = Math.min(.15, s*.18); }
      else if (metal === 'bronze') { targetHue = 24; targetSat = Math.min(.78, s*1.28); targetLight = Math.max(.08, l*.84); }
      else if (metal === 'black') { targetHue = 235; targetSat = Math.min(.16, s*.18); targetLight = Math.max(.055, l*.43); }
      [rr,gg,bb] = studioHslToRgb(targetHue, targetSat, targetLight);
    }
    const isCrystal = l > .62 && s < .38;
    if (crystalTone && isCrystal) {
      const mix = .30;
      rr = rr*(1-mix) + crystalTone[0]*mix;
      gg = gg*(1-mix) + crystalTone[1]*mix;
      bb = bb*(1-mix) + crystalTone[2]*mix;
    }
    data[i] = rr; data[i+1] = gg; data[i+2] = bb;
  }
  ctx.putImageData(frame, 0, 0);
  return canvas.toDataURL('image/png');
}

function studioLoadModel(modelKey) {
  const model = ZELLER_MODELS[modelKey];
  if (!model) return;
  zellerStudioState.model = modelKey;
  const target = studioEl('studio-product-photo');
  const status = studioEl('studio-status');
  target.alt = model.name + ' chandelier product reference';
  const source = new Image();
  source.decoding = 'async';
  source.onload = () => {
    zellerStudioState.image = source;
    zellerStudioState.imageLoaded = true;
    studioApplyAppearance();
    if (status) status.textContent = model.roomReference
      ? 'INSTALLED ROOM REFERENCE · ORIGINAL PHOTOGRAPH'
      : 'REAL PRODUCT PHOTOGRAPHY · DRAG TO POSITION';
  };
  source.onerror = () => {
    zellerStudioState.imageLoaded = false;
    if (status) status.textContent = 'PRODUCT PHOTOGRAPH COULD NOT BE LOADED';
  };
  source.src = model.image;
  studioEl('studio-model-name').textContent = model.name;
  studioEl('studio-model-desc').textContent = model.description;
  studioEl('studio-model-eyebrow').textContent = model.eyebrow;
  document.querySelectorAll('[data-model]').forEach(button => {
    button.classList.toggle('active', button.dataset.model === modelKey);
  });
  const roomNote = studioEl('studio-room-note');
  if (roomNote) roomNote.hidden = !model.roomReference;
  const colourNote = studioEl('studio-colour-note');
  if (colourNote) colourNote.hidden = !model.roomReference;
  const upload = studioEl('studio-room-upload');
  const uploadLabel = document.querySelector('label[for="studio-room-upload"]');
  if (uploadLabel) uploadLabel.classList.toggle('is-disabled', model.roomReference);
  if (upload) upload.disabled = model.roomReference;
  document.querySelectorAll('[data-metal],[data-crystal]').forEach(button => { button.disabled = model.roomReference; });
  const temperature = studioEl('studio-temperature');
  if (temperature) temperature.disabled = model.roomReference;
  studioEl('studio-scene').classList.toggle('lifestyle-reference', model.roomReference);
  if (model.roomReference) {
    studioEl('studio-room-photo').hidden = true;
    studioEl('studio-scene').classList.remove('room-mode');
  } else if (zellerStudioState.roomUrl) {
    studioEl('studio-room-photo').hidden = false;
    studioEl('studio-scene').classList.add('room-mode');
  }
  studioApplyPlacement();
}
function studioApplyAppearance() {
  const model = ZELLER_MODELS[zellerStudioState.model];
  const image = zellerStudioState.image;
  if (!image || !image.complete || !image.naturalWidth) return;
  const target = studioEl('studio-product-photo');
  if (!model.roomReference) target.src = studioRecolour(image);
  else target.src = model.image;
  const light = ZELLER_LIGHTS[zellerStudioState.light];
  const scene = studioEl('studio-scene');
  scene.style.setProperty('--studio-glow', light.glow);
  scene.dataset.light = zellerStudioState.light;
  const labels = {
    gold: 'Gold', chrome: 'Polished chrome', bronze: 'Antique bronze', black: 'Midnight black'
  };
  const crystalLabels = { clear: 'Clear crystal', champagne: 'Champagne crystal', smoke: 'Smoked crystal', rose: 'Rose crystal' };
  const finishValue = studioEl('studio-finish-value');
  if (finishValue) finishValue.textContent = labels[zellerStudioState.finish];
  const crystalValue = studioEl('studio-crystal-value');
  if (crystalValue) crystalValue.textContent = crystalLabels[zellerStudioState.crystal];
  studioApplyPlacement();
}

function studioApplyPlacement() {
  const image = studioEl('studio-product-photo');
  if (!image) return;
  const model = ZELLER_MODELS[zellerStudioState.model];
  image.style.left = zellerStudioState.x + '%';
  image.style.top = zellerStudioState.y + '%';
  image.style.height = (model.roomReference ? 96 : 94 * zellerStudioState.scale / 100) + '%';
  image.style.transform = `translate(-50%,-50%) perspective(1200px) rotateY(${zellerStudioState.angle}deg)`;
  image.style.mixBlendMode = model.roomReference ? 'normal' : 'screen';
  image.style.cursor = model.roomReference ? 'default' : 'grab';
  studioEl('studio-scale-value').textContent = zellerStudioState.scale + '%';
  const angleValue = studioEl('studio-angle-value');
  if (angleValue) angleValue.textContent = Math.abs(zellerStudioState.angle) + '°';
  studioEl('studio-position-x').value = zellerStudioState.x;
  studioEl('studio-position-y').value = zellerStudioState.y;
  studioEl('studio-scale').value = zellerStudioState.scale;
  const angle = studioEl('studio-angle'); if (angle) angle.value = zellerStudioState.angle;
}

function studioSetRoom(file) {
  if (!file || !file.type.startsWith('image/')) return;
  if (file.size > 18 * 1024 * 1024) { alert('Please choose a room photograph under 18 MB.'); return; }
  if (ZELLER_MODELS[zellerStudioState.model].roomReference) {
    alert('This selection is a complete installed-room reference photo. Choose Regency or Empire Cascade to place an isolated chandelier over your own room photo.');
    return;
  }
  if (zellerStudioState.roomUrl) URL.revokeObjectURL(zellerStudioState.roomUrl);
  zellerStudioState.roomUrl = URL.createObjectURL(file);
  const room = studioEl('studio-room-photo');
  room.onload = () => { room.hidden = false; studioEl('studio-scene').classList.add('room-mode'); };
  room.onerror = () => { alert('The room photo could not be opened. Try a JPG, PNG or WEBP image.'); };
  room.src = zellerStudioState.roomUrl;
}

function studioBindDrag() {
  const stage = studioEl('studio-scene');
  const image = studioEl('studio-product-photo');
  image.addEventListener('pointerdown', event => {
    if (ZELLER_MODELS[zellerStudioState.model].roomReference || !zellerStudioState.roomUrl) return;
    event.preventDefault(); zellerStudioState.dragging = true;
    zellerStudioState.startX = event.clientX; zellerStudioState.startY = event.clientY;
    image.setPointerCapture(event.pointerId); image.style.cursor = 'grabbing';
  });
  image.addEventListener('pointermove', event => {
    if (!zellerStudioState.dragging) return;
    const rect = stage.getBoundingClientRect();
    zellerStudioState.x = Math.max(8, Math.min(92, zellerStudioState.x + (event.clientX-zellerStudioState.startX)/rect.width*100));
    zellerStudioState.y = Math.max(8, Math.min(92, zellerStudioState.y + (event.clientY-zellerStudioState.startY)/rect.height*100));
    zellerStudioState.startX = event.clientX; zellerStudioState.startY = event.clientY;
    studioApplyPlacement();
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(type => image.addEventListener(type, () => {
    zellerStudioState.dragging = false;
    image.style.cursor = 'grab';
  }));
}

function studioExport() {
  const model = ZELLER_MODELS[zellerStudioState.model];
  const stage = studioEl('studio-scene');
  const room = studioEl('studio-room-photo');
  const image = studioEl('studio-product-photo');
  const rect = stage.getBoundingClientRect();
  const scale = Math.min(1, 2400 / Math.max(rect.width, rect.height));
  const width = Math.max(1, Math.round(rect.width*scale));
  const height = Math.max(1, Math.round(rect.height*scale));
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#191522'; ctx.fillRect(0,0,width,height);
  if (zellerStudioState.roomUrl && !model.roomReference && !room.hidden) {
    const ratio = Math.max(width/room.naturalWidth, height/room.naturalHeight);
    const rw = room.naturalWidth*ratio, rh=room.naturalHeight*ratio;
    ctx.drawImage(room,(width-rw)/2,(height-rh)/2,rw,rh);
    ctx.globalCompositeOperation = 'screen';
  } else {
    ctx.fillStyle = '#171421'; ctx.fillRect(0,0,width,height);
    ctx.globalCompositeOperation = model.roomReference ? 'source-over' : 'screen';
  }
  const targetHeight = model.roomReference ? height*.96 : height*.94*zellerStudioState.scale/100;
  const targetWidth = targetHeight*(image.naturalWidth/image.naturalHeight);
  ctx.save();
  ctx.translate(width*zellerStudioState.x/100,height*zellerStudioState.y/100);
  ctx.transform(1,0,Math.tan(zellerStudioState.angle*Math.PI/180),1,0,0);
  ctx.drawImage(image,-targetWidth/2,-targetHeight/2,targetWidth,targetHeight);
  ctx.restore(); ctx.globalCompositeOperation='source-over';
  canvas.toBlob(blob=>{
    if(!blob){alert('The preview could not be exported.');return;}
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='zeller-room-visualisation.png';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  },'image/png');
}

function initChandelierStudio() {
  const root = studioEl('studio-app');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';
  document.querySelectorAll('[data-model]').forEach(button => button.addEventListener('click', () => studioLoadModel(button.dataset.model)));
  document.querySelectorAll('[data-metal]').forEach(button => button.addEventListener('click', () => {
    zellerStudioState.finish = button.dataset.metal;
    document.querySelectorAll('[data-metal]').forEach(item=>item.classList.toggle('active',item===button));
    studioApplyAppearance();
  }));
  document.querySelectorAll('[data-crystal]').forEach(button => button.addEventListener('click', () => {
    zellerStudioState.crystal = button.dataset.crystal;
    document.querySelectorAll('[data-crystal]').forEach(item=>item.classList.toggle('active',item===button));
    studioApplyAppearance();
  }));
  studioEl('studio-temperature').addEventListener('change', event => { zellerStudioState.light=event.target.value; studioApplyAppearance(); });
  studioEl('studio-scale').addEventListener('input', event => { zellerStudioState.scale=+event.target.value; studioApplyPlacement(); });
  studioEl('studio-position-x').addEventListener('input', event => { zellerStudioState.x=+event.target.value; studioApplyPlacement(); });
  studioEl('studio-position-y').addEventListener('input', event => { zellerStudioState.y=+event.target.value; studioApplyPlacement(); });
  const angle=studioEl('studio-angle');
  if(angle) angle.addEventListener('input', event => { zellerStudioState.angle=+event.target.value; studioApplyPlacement(); });
  studioEl('studio-room-upload').addEventListener('change', event => studioSetRoom(event.target.files && event.target.files[0]));
  studioEl('studio-clear-room').addEventListener('click', () => {
    if(zellerStudioState.roomUrl) URL.revokeObjectURL(zellerStudioState.roomUrl);
    zellerStudioState.roomUrl=null;studioEl('studio-room-photo').hidden=true;studioEl('studio-room-upload').value='';
    studioEl('studio-scene').classList.remove('room-mode');
    zellerStudioState.x=50;zellerStudioState.y=44;studioApplyPlacement();
  });
  studioEl('studio-reset-camera').addEventListener('click', () => {
    zellerStudioState.x=50;zellerStudioState.y=44;zellerStudioState.scale=100;zellerStudioState.angle=0;studioApplyPlacement();
  });
  studioEl('studio-download').addEventListener('click', studioExport);
  studioEl('studio-request').addEventListener('click', () => {
    const model=ZELLER_MODELS[zellerStudioState.model];
    const summary=[model.name,'Metal: '+ZELLER_FINISHES[zellerStudioState.finish].label,
      'Crystal: '+ZELLER_CRYSTALS[zellerStudioState.crystal].label,
      'Light: '+ZELLER_LIGHTS[zellerStudioState.light].label,
      'Scale: '+zellerStudioState.scale+'%','Angle: '+zellerStudioState.angle+'°'].join(' · ');
    if(typeof window.enq==='function') window.enq('Chandelier Studio — '+summary);
  });
  studioBindDrag();
  studioLoadModel('regency');
}
window.initChandelierStudio = initChandelierStudio;
window.addEventListener('hashchange', () => {
  if(location.hash !== '#studio' && zellerStudioState.roomUrl) {
    URL.revokeObjectURL(zellerStudioState.roomUrl); zellerStudioState.roomUrl=null;
  }
});
if (location.hash === '#studio') initChandelierStudio();