/* Scannen mit laufender Kamera. Ohne Kamerazugriff bleibt das Foto */
(()=>{
const d=document.createElement('dialog');d.id='cam';d.innerHTML='<h2></h2><div class="vw"><video playsinline muted></video><i></i></div><p role="status"></p><div class="row"><button type="button" class="b" data-c="foto">Stattdessen fotografieren</button><button type="button" class="b" data-c="zu">Abbrechen</button></div>';
document.body.append(d);const v=d.querySelector('video'),msg=d.querySelector('p');let stream=null,run=0,inp=null,photo=false;
const stop=()=>{run++;stream?.getTracks().forEach(t=>t.stop());stream=null;v.srcObject=null;if(d.open)d.close()};
d.addEventListener('cancel',e=>{e.preventDefault();stop()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&d.open)stop()});
d.addEventListener('click',e=>{const a=e.target.dataset?.c;if(a=='zu')stop();if(a=='foto'){const i=inp;stop();photo=true;i?.click();photo=false}});
document.addEventListener('click',e=>{const l=e.target.closest?.('.scan');if(!l||photo||!navigator.mediaDevices?.getUserMedia)return;e.preventDefault();e.stopPropagation();const T=window.__t;if(!T.isReady())return T.toast('Einen Moment, die Daten laden noch.');open(l.querySelector('input'))},true);
async function open(i){inp=i;const qr=i.id=='scan',T=window.__t,at=qr?0:T.barCtx(),my=++run;d.className=qr?'qrm':'';d.querySelector('h2').textContent=qr?'QR-Code scannen':'Barcode scannen';msg.textContent='Kamera startet …';d.showModal();
 let J=null;try{const[s,j]=await Promise.all([navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}}),qr?T.lib('read'):null]);J=j;if(my!=run)return s.getTracks().forEach(t=>t.stop());stream=s;v.srcObject=s;await v.play()}catch{if(my==run)msg.textContent='Die Kamera ist nicht freigegeben. Erlaube sie in den Einstellungen oder nimm ein Foto auf.';return}
 msg.textContent=qr?'Halte den Code in den Rahmen.':'Halte den Barcode gerade in den Rahmen.';const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});let last='',t0=Date.now();
 while(my==run){await new Promise(r=>setTimeout(r,90));if(my!=run||!v.videoWidth)continue;const W=v.videoWidth,H=v.videoHeight;
  if(qr){const z=Math.min(1,720/Math.max(W,H));c.width=W*z;c.height=H*z;g.drawImage(v,0,0,c.width,c.height);const r=J(g.getImageData(0,0,c.width,c.height).data,c.width,c.height),m=r&&r.data.match(/#ort-([a-z0-9]+)$/);if(m){stop();return T.openPlace(m[1])}if(r)msg.textContent='Dieser QR-Code gehört nicht zu deinen Bereichen.'}
  else{const w=Math.min(W*.86,H*1.4),h=Math.min(H*.5,w*.55),z=Math.min(1,960/w);c.width=w*z;c.height=h*z;g.drawImage(v,(W-w)/2,(H-h)/2,w,h,0,0,c.width,c.height);const b=T.eanFind(g.getImageData(0,0,c.width,c.height).data,c.width,c.height,[0,12,168,90]);if(b&&b==last){stop();return T.barEnd(at,b,'')}if(b)last=b}
  if(Date.now()-t0>9000)msg.textContent=qr?'Noch nichts erkannt. Geh näher heran und sorg für mehr Licht.':'Noch nichts erkannt. Geh etwas näher oder weiter weg und sorg für mehr Licht.'}}
})();
