import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { World } from './worlds';

export type PlanetHandle = { reset: () => void; capture: () => string | undefined; zoom: (direction: number) => void };
const vertex = `varying vec3 vNormal; varying vec3 vPosition; varying vec3 vWorld;
void main(){vNormal=normalize(normalMatrix*normal);vPosition=position;vWorld=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const noise = `
float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.;float a=.5;for(int i=0;i<6;i++){v+=a*noise(p);p=p*2.03+vec3(7.1,3.4,2.8);a*=.5;}return v;}`;
const fragment = `${noise}
varying vec3 vNormal;varying vec3 vPosition;varying vec3 vWorld;
uniform vec3 uOcean,uLand,uAtmosphere;uniform float uSeed,uWater,uClouds,uGlow,uLight;
void main(){
vec3 p=normalize(vPosition);float terrain=fbm(p*3.5+uSeed);float level=.28+uWater*.004;
float land=smoothstep(level-.012,level+.025,terrain);
float detail=fbm(p*48.+uSeed);vec3 sea=uOcean*(.45+terrain*.9);vec3 ground=mix(uLand*.45,uLand*1.2,detail);
ground=mix(ground,vec3(.84,.89,.86),smoothstep(.82,.99,abs(p.y))*.75);
vec3 color=mix(sea,ground,land);
float cloud=fbm(p*7.+vec3(uSeed,8.,2.));cloud=smoothstep(.72-uClouds*.0035,.86-uClouds*.0035,cloud);
color=mix(color,vec3(.91,.95,.97),cloud*.88);
vec3 light=normalize(vec3(-1.4+uLight*.022,1.0,1.6));vec3 n=normalize(vNormal);
float day=max(dot(n,light),0.);color*=.065+day*1.35;
float spec=pow(max(dot(reflect(-light,n),vec3(0.,0.,1.)),0.),34.);color+=vec3(.55,.72,.77)*spec*(1.-land)*.32;
float rim=pow(1.-max(dot(n,vec3(0,0,1)),0.),3.5);color+=uAtmosphere*rim*(uGlow*.012)*(.15+day*.8);
gl_FragColor=vec4(color,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

export const Planet = forwardRef<PlanetHandle, { world: World; paused: boolean; quality: boolean; onReady: () => void }>(function Planet({ world, paused, quality, onReady }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const settings = useRef({ world, paused, quality });
  settings.current = { world, paused, quality };
  const runtime = useRef<{ renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; controls: OrbitControls } | null>(null);
  const [failed, setFailed] = useState(false);
  const ready = useRef(onReady); ready.current = onReady;
  useImperativeHandle(ref, () => ({
    reset() { const r = runtime.current; if (r) { r.camera.position.set(0, .12, 5.5); r.controls.target.set(0, 0, 0); r.controls.update(); } },
    capture() { const r = runtime.current; if (!r || failed) return; r.renderer.render(r.scene, r.camera); return r.renderer.domElement.toDataURL('image/png'); },
    zoom(direction) { const r = runtime.current; if (r) { r.camera.position.multiplyScalar(direction > 0 ? .85 : 1.18); r.controls.update(); } },
  }), [failed]);
  useEffect(() => {
    if (!host.current) return;
    const element = host.current;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { setFailed(true); ready.current(); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    element.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-label', 'Planeta 3D interativo. Arraste para orbitar e use os botões para aproximar.');
    renderer.domElement.setAttribute('role', 'img');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
    camera.position.set(0, .12, 5.5);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 3.3; controls.maxDistance = 8; controls.enableZoom = false;
    const uniforms = { uOcean: { value: new THREE.Color() }, uLand: { value: new THREE.Color() }, uAtmosphere: { value: new THREE.Color() }, uSeed: { value: 0 }, uWater: { value: 0 }, uClouds: { value: 0 }, uGlow: { value: 0 }, uLight: { value: 0 } };
    const globe = new THREE.Mesh(new THREE.SphereGeometry(1.25, 96, 64), new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms }));
    globe.rotation.z = .15; scene.add(globe);
    const haloMaterial = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: `varying vec3 vNormal;uniform vec3 uColor;uniform float uStrength;void main(){float a=pow(max(0.,1.-abs(dot(normalize(vNormal),vec3(0,0,1)))),4.);gl_FragColor=vec4(uColor,a*uStrength);}`, uniforms: { uColor: { value: new THREE.Color() }, uStrength: { value: .3 } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide });
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1.29, 64, 48), haloMaterial); scene.add(halo);
    const ringMaterial = new THREE.ShaderMaterial({ vertexShader: `varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec3 p;uniform vec3 color;void main(){float r=length(p.xy);float stripes=.4+.3*sin(r*150.)+.15*sin(r*370.);float edge=smoothstep(1.5,1.65,r)*(1.-smoothstep(2.15,2.3,r));gl_FragColor=vec4(color,stripes*edge*.65);}`, uniforms: { color: { value: new THREE.Color('#baab8a') } }, side: THREE.DoubleSide, transparent: true, depthWrite: false });
    const rings = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.3, 160), ringMaterial); rings.rotation.x = 1.17; rings.rotation.y = -.25; scene.add(rings);
    const starGeometry = new THREE.BufferGeometry();
    const stars = new Float32Array(2100); let seed = 2345;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < stars.length; i += 3) { stars[i] = (rand() - .5) * 36; stars[i + 1] = (rand() - .5) * 24; stars[i + 2] = -5 - rand() * 18; }
    starGeometry.setAttribute('position', new THREE.BufferAttribute(stars, 3));
    const starMaterial = new THREE.PointsMaterial({ color: '#b4c8d6', size: .022, transparent: true, opacity: .65, sizeAttenuation: true });
    scene.add(new THREE.Points(starGeometry, starMaterial));
    runtime.current = { renderer, camera, scene, controls };
    let dirty = true;
    controls.addEventListener('change', () => { dirty = true; });
    const resize = () => { const { width, height } = element.getBoundingClientRect(); renderer.setSize(width, height); camera.aspect = width / Math.max(height, 1); camera.updateProjectionMatrix(); dirty = true; };
    const observer = new ResizeObserver(resize); observer.observe(element); resize();
    let last = 0, visible = true, first = true, lastQuality: boolean | undefined;
    let previousWorld: World | undefined;
    const visibility = () => { visible = !document.hidden; last = 0; }; document.addEventListener('visibilitychange', visibility);
    const lost = (event: Event) => { event.preventDefault(); setFailed(true); renderer.setAnimationLoop(null); }; renderer.domElement.addEventListener('webglcontextlost', lost);
    renderer.setAnimationLoop((time) => {
      if (!visible) return;
      const delta = last ? Math.min((time - last) / 1000, .05) : 0; last = time;
      const { world: w, paused: stopped, quality: high } = settings.current;
      if (lastQuality !== high) { renderer.setPixelRatio(high ? Math.min(window.devicePixelRatio, 1.75) : 1); resize(); lastQuality = high; }
      uniforms.uOcean.value.set(w.color); uniforms.uLand.value.set(w.land); uniforms.uAtmosphere.value.set(w.atmosphere);
      uniforms.uSeed.value = w.seed; uniforms.uWater.value = w.water; uniforms.uClouds.value = w.clouds; uniforms.uGlow.value = w.glow; uniforms.uLight.value = w.light;
      haloMaterial.uniforms.uColor.value.set(w.atmosphere); haloMaterial.uniforms.uStrength.value = w.glow / 150;
      rings.visible = w.rings;
      if (!stopped) globe.rotation.y += delta * w.speed * .002;
      controls.update(delta);
      if (!stopped || dirty || previousWorld !== w) { renderer.render(scene, camera); dirty = false; previousWorld = w; }
      if (first) { first = false; ready.current(); }
    });
    return () => { renderer.setAnimationLoop(null); observer.disconnect(); document.removeEventListener('visibilitychange', visibility); renderer.domElement.removeEventListener('webglcontextlost', lost); controls.dispose(); globe.geometry.dispose(); globe.material.dispose(); halo.geometry.dispose(); haloMaterial.dispose(); rings.geometry.dispose(); ringMaterial.dispose(); starGeometry.dispose(); starMaterial.dispose(); renderer.dispose(); renderer.domElement.remove(); runtime.current = null; };
  }, []);
  return <div className="planet-stage" ref={host}>{failed && <div className="webgl-fallback"><div className="fallback-planet" style={{ background: `radial-gradient(circle at 30% 30%, ${world.land}, ${world.color} 50%, #05080e 80%)` }}/><p>Visualização simplificada. O 3D precisa de WebGL 2 e aceleração gráfica. Seus controles e mundos salvos continuam disponíveis.</p></div>}</div>;
});
