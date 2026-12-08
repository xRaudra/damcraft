const menu=document.querySelector('.replica-menu');
const toggle=document.querySelector('.menu-toggle');
function closeMenu(){menu.hidden=true;document.body.classList.remove('menu-open');toggle.setAttribute('aria-expanded','false');toggle.focus();}
toggle?.addEventListener('click',()=>{menu.hidden=false;document.body.classList.add('menu-open');toggle.setAttribute('aria-expanded','true');menu.querySelector('button').focus();});
menu?.querySelector('button').addEventListener('click',closeMenu);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)closeMenu();if(e.key==='Tab'&&!menu.hidden){const controls=[...menu.querySelectorAll('a,button')];const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});

// Visible local images replace the original hydration-dependent loading masks.
document.querySelectorAll('img').forEach(img=>{img.addEventListener('load',()=>img.style.opacity='1',{once:true});if(img.complete)img.style.opacity='1';});
document.querySelectorAll('a').forEach(a=>{if(a.textContent.trim()==='Start a Project'||a.textContent.trim()==="Let's work together"){a.href='/contact';}});

// Preserve the original light-to-dark progression without requiring Svelte runtime state.
if(location.pathname==='/'){
 const first=[...document.querySelectorAll('section')].find(s=>s.textContent.includes('LATEST WORK'));
 if(first){const parent=first.parentNode;const group=document.createElement('div');group.className='replica-dark-zone';parent.insertBefore(group,first);let node=first;while(node){let next=node.nextSibling;group.appendChild(node);node=next;}}
}

const header = document.querySelector('.replica-nav');
if (header) {
  let frame = 0;
  function updateNavSurface() {
    frame = 0;
    // Use the section behind the logo so both surfaces switch together.
    const { left, top, width, height } = header.querySelector('.nav-logo').getBoundingClientRect();
    const backdrop = document.elementsFromPoint(left + width / 2, top + height / 2)
      .find(element => !header.contains(element) && !menu?.contains(element));
    let dark = false;
    for (let element = backdrop; element; element = element.parentElement) {
      const channels = getComputedStyle(element).backgroundColor.match(/[\d.]+/g)?.map(Number);
      if (!channels || (channels[3] ?? 1) < 0.5) continue;
      const [red, green, blue] = channels;
      dark = red * 0.2126 + green * 0.7152 + blue * 0.0722 < 64;
      break;
    }
    header.classList.toggle('nav-over-dark', dark);
  }
  function queueNavSurface() {
    if (!frame) frame = requestAnimationFrame(updateNavSurface);
  }
  updateNavSurface();
  window.addEventListener('scroll', queueNavSurface, { passive: true });
  window.addEventListener('resize', queueNavSurface);
  new ResizeObserver(queueNavSurface).observe(document.body);
}

// Contact requests use the server when configured, with a direct email fallback.
let contactDelivery;
function initializeContactForm(form) {
  form.querySelectorAll('.service-options button').forEach(button => {
    button.addEventListener('click', () => button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true')));
  });
  contactDelivery ??= fetch('/api/contact', { signal: AbortSignal.timeout(5000) })
    .then(response => response.ok ? response.json() : null)
    .then(data => Boolean(data?.available))
    .catch(() => false);
  contactDelivery.then(available => {
    if (available) return;
    form.querySelector('[type=submit]').textContent = 'Compose email ↗';
    form.querySelector('.form-message').textContent = 'Opens your email app.';
  });
  form.addEventListener('submit',async event=>{
   event.preventDefault();if(!form.reportValidity())return;
   const button=form.querySelector('[type=submit]'),status=form.querySelector('.form-message');if(button.disabled)return;
   const data=new FormData(form);const services=[...form.querySelectorAll('[aria-pressed=true]')].map(b=>b.textContent.trim());
   const payload={name:data.get('name'),email:data.get('email'),phone:data.get('phone'),message:data.get('message'),_hp_website:data.get('_hp_website'),services};
   button.disabled=true;
   try{
    const available=await contactDelivery;
    if(!available){
     const body=`Name: ${payload.name}\nEmail: ${payload.email}\nPhone: ${payload.phone||'Not provided'}\nServices: ${services.join(', ')||'Not selected'}\n\n${payload.message}`;
     window.location.href='mailto:hello@damcraft.com?subject='+encodeURIComponent('Project inquiry — '+payload.name)+'&body='+encodeURIComponent(body);
     status.textContent='Your email draft is ready in your email app.';
    }else{
     button.textContent='Sending…';status.textContent='';
     const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});
     const result=await response.json();if(!response.ok)throw new Error(result.error||'We couldn’t send your message. Please email hello@damcraft.com.');
     status.textContent='Thanks — your message has been sent.';form.reset();form.querySelectorAll('[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed','false'));
    }
   }catch(error){status.textContent=error.message||'Please email hello@damcraft.com directly.';}
   finally{button.disabled=false;button.textContent=await contactDelivery?'Send message ↗':'Compose email ↗';}
  });
}

document.querySelectorAll('.contact-form').forEach(initializeContactForm);

if (toggle && typeof HTMLDialogElement !== 'undefined') {
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'contact-trigger';
  trigger.setAttribute('aria-label', 'Open contact form');
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', 'contact-drawer');
  trigger.innerHTML = '<svg viewBox="0 0 28 19" aria-hidden="true"><path d="M5 2h.01M8 2h.01M11 2h.01M14 2h.01M17 2h.01M20 2h.01M2 5h.01M5 5h.01M8 5h.01M11 5h.01M17 5h.01M20 5h.01M23 5h.01M26 5h.01M2 8h.01M5 8h.01M11 8h.01M14 8h.01M17 8h.01M23 8h.01M26 8h.01M2 11h.01M5 11h.01M8 11h.01M14 11h.01M20 11h.01M23 11h.01M26 11h.01M2 14h.01M5 14h.01M8 14h.01M11 14h.01M14 14h.01M17 14h.01M20 14h.01M23 14h.01M26 14h.01M2 17h.01M5 17h.01M8 17h.01M11 17h.01M14 17h.01M17 17h.01M20 17h.01M23 17h.01M26 17h.01" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linecap="round"/></svg>';
  const drawer = document.createElement('dialog');
  drawer.id = 'contact-drawer';
  drawer.className = 'contact-drawer';
  drawer.setAttribute('aria-labelledby', 'contact-drawer-title');
  drawer.innerHTML = `<div class="contact-drawer-heading">
    <h2 id="contact-drawer-title">Ready to <span>get started?</span></h2>
    <button type="button" class="contact-drawer-close" aria-label="Close contact form" autofocus>×</button>
  </div><form class="contact-form" action="/api/contact" method="post">
      <label class="drawer-field"><input placeholder=" " name="name" autocomplete="name" maxlength="200" required=""><span>Your name</span></label>
      <label class="drawer-field"><input placeholder=" " name="email" type="email" autocomplete="email" maxlength="200" required=""><span>Email address</span></label>
      <label class="drawer-field"><input placeholder=" " name="phone" type="tel" autocomplete="tel" maxlength="50"><span>Phone (optional)</span></label>
      <label class="drawer-field"><textarea placeholder=" " name="message" rows="5" maxlength="5000" required=""></textarea><span>Tell us about your project</span></label>
      <fieldset class="service-options"><legend>What can we help with?</legend><button type="button" aria-pressed="false">Brand Strategy</button><button type="button" aria-pressed="false">Brand Identity</button><button type="button" aria-pressed="false">User Experience Design</button><button type="button" aria-pressed="false">Web Development</button><button type="button" aria-pressed="false">eCommerce</button><button type="button" aria-pressed="false">Web &amp; Mobile Applications</button></fieldset>
      <div class="form-honeypot" aria-hidden="true">
      <label>Website<input name="_hp_website" tabindex="-1" autocomplete="off"></label></div>
      <button class="submit-contact" type="submit">Send message <span aria-hidden="true">↗</span></button>
      <p class="form-message" role="status" aria-live="polite"></p>
      <p class="contact-email">Prefer email? <a href="mailto:hello@damcraft.com">hello@damcraft.com</a></p>
      </form>`;
  const form = drawer.querySelector('.contact-form');
  drawer.querySelector('.contact-drawer-close').addEventListener('click', () => drawer.close());
  drawer.addEventListener('close', () => trigger.focus({ preventScroll: true }));
  drawer.addEventListener('click', event => {
    if (event.target !== drawer) return;
    const bounds = drawer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) drawer.close();
  });

  trigger.addEventListener('click', () => initializeContactForm(form), { once: true });
  trigger.addEventListener('click', () => drawer.showModal());

  document.body.append(drawer);
  toggle.before(trigger);
}

// Extrude the Damcraft logo with the reconstructed emblem's original material and motion.
async function startHero(){
 const host=document.querySelector('.hero-visual');if(!host)return;
 let renderer;
 try{
  const THREE=await import('three');
  const [{SVGLoader},{RoomEnvironment}]=await Promise.all([import('/assets/vendor/SVGLoader.js'),import('/assets/vendor/RoomEnvironment.js')]);
  const canvas=host.querySelector('canvas');
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(45,1,.1,1000);
  const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;pmrem.dispose();
  scene.add(new THREE.AmbientLight(0xffffff,.5));const key=new THREE.DirectionalLight(0xfff5e0,4);key.position.set(60,80,60);scene.add(key);
  const blue=new THREE.PointLight(0x66aaff,8,400);blue.position.set(-80,-40,40);scene.add(blue);
  const warm=new THREE.PointLight(0xff6633,6,400);warm.position.set(40,-80,-40);scene.add(warm);
  const group=new THREE.Group();scene.add(group);
  const svg=await fetch(host.querySelector('.hero-fallback').src).then(r=>r.text());const data=new SVGLoader().parse(svg);
  const box=new THREE.Box3();for(const p of data.paths)for(const shape of SVGLoader.createShapes(p)){const g=new THREE.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});g.computeBoundingBox();box.union(g.boundingBox);g.dispose();}
  const center=new THREE.Vector3();box.getCenter(center);
  const material=new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(.08,.08,.6),metalness:.98,roughness:.08,envMapIntensity:2.2});
  // Keep the bevel narrow enough to preserve the gaps in the lettering.
  for(const path of data.paths)for(const shape of SVGLoader.createShapes(path)){
   const geometry=new THREE.ExtrudeGeometry(shape,{depth:14,curveSegments:64,bevelEnabled:true,bevelThickness:2,bevelSize:.24,bevelSegments:24});
   geometry.translate(-center.x,-center.y,-7);
   const mesh=new THREE.Mesh(geometry,material);mesh.scale.y=-1;group.add(mesh);
  }
  const bounds=new THREE.Box3().setFromObject(group),size=new THREE.Vector3(),mid=new THREE.Vector3();bounds.getSize(size);bounds.getCenter(mid);group.position.copy(mid).negate();
  const fit=()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;const angle=camera.fov*Math.PI/180;camera.position.z=Math.max(size.y/(Math.tan(angle/2)),size.x/(Math.tan(angle/2)*camera.aspect));camera.updateProjectionMatrix();renderer.setSize(w,h);};
  fit();new ResizeObserver(fit).observe(host);
  const pointer={x:0,y:0},smooth={x:0,y:0};host.parentElement.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width-.5)*2;pointer.y=((e.clientY-r.top)/r.height-.5)*2;});host.parentElement.addEventListener('pointerleave',()=>{pointer.x=pointer.y=0;});
  host.classList.add('rendered');const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let frame=0;const clock=new THREE.Clock();
  function render(){const t=clock.getElapsedTime();smooth.x+=(pointer.x-smooth.x)*.055;smooth.y+=(pointer.y-smooth.y)*.055;group.rotation.y=smooth.x*.65+(reduced?0:Math.sin(t*.35)*.05);group.rotation.x=smooth.y*.5+(reduced?0:Math.sin(t*.28)*.04);group.position.y=5+(reduced?0:Math.sin(t*2)*1.4);warm.intensity=5+(reduced?0:Math.sin(t*1.8)*2.5);renderer.render(scene,camera);frame=requestAnimationFrame(render);}
  render();window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);renderer.dispose();},{once:true});
 }catch(error){renderer?.dispose();host.classList.remove('rendered');host.classList.add('fallback');console.info('Using the SVG emblem fallback because WebGL is unavailable.');}
}
startHero();

for (const wordmark of document.querySelectorAll('.footer-wordmark')) {
  wordmark.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const bounds = wordmark.getBoundingClientRect();
    wordmark.style.setProperty('--spot-x', `${event.clientX - bounds.left}px`);
    wordmark.style.setProperty('--spot-y', `${event.clientY - bounds.top}px`);
    wordmark.classList.add('has-spotlight');
  });
  wordmark.addEventListener('pointerleave', () => wordmark.classList.remove('has-spotlight'));
}
