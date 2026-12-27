"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Galería 3D de la portada: los productos vienen de lejos por los costados de la frase y se deshacen al llegar.
 *  Avanza sola y también con el scroll, que además va cambiando la frase. Sin WebGL queda solo el texto. */
const PICS = ["headset", "monitor", "joystick", "microfono"]; // todas con el mismo fondo blanco, para que no se mezclen estilos
const SPOT = [[-1, 1], [1, -1], [-1, -1], [1, 1]]; // una esquina para cada una: nunca se cruzan entre ellas ni con la frase
const NEAR = 4.2, TAN = Math.tan(Math.PI / 8); // mitad del ángulo de la cámara

const vertex = `attribute vec3 position; attribute vec2 uv; uniform mat4 modelViewMatrix, projectionMatrix; uniform float uBend, uTime, uSeed; varying vec2 vUv;
void main() { vUv = uv; vec3 p = position; p.z += dot(p.xy, p.xy) * uBend + sin(p.x * 4. + uTime * 1.3 + uSeed) * .035 + sin(p.y * 5. + uTime + uSeed) * .03; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`;
const fragment = `precision highp float; uniform sampler2D tMap; uniform vec2 uCover; uniform float uAlpha, uBlur, uAspect; varying vec2 vUv;
void main() { vec2 uv = (vUv - .5) * uCover + .5; vec3 c = texture2D(tMap, uv, uBlur).rgb;
vec2 q = abs(vUv - .5) * vec2(uAspect, 1.) - vec2(uAspect, 1.) * .5 + .035; float edge = 1. - smoothstep(.03, .036, length(max(q, 0.)));
gl_FragColor = vec4(c, uAlpha * edge); }`;

export function Gallery({ steps, children }: { steps: ReactNode[]; children: ReactNode }) {
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), [on, setOn] = useState(0);
  useEffect(() => {
    const f = () => { const r = root.current!.getBoundingClientRect(), p = -r.top / Math.max(1, r.height - innerHeight); setOn(Math.min(steps.length - 1, Math.max(0, Math.floor(p * steps.length)))); };
    f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f);
  }, [steps.length]);

  useEffect(() => {
    const el = stage.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dead = false, off = () => {};
    // El motor 3D se baja después del texto, para que la portada aparezca enseguida.
    import("ogl").then(({ Renderer, Camera, Transform, Plane, Program, Mesh, Texture }) => {
      if (dead) return;
      let renderer: InstanceType<typeof Renderer>;
      try { renderer = new Renderer({ alpha: true, antialias: true, dpr: Math.min(devicePixelRatio, 2) }); if (!renderer.gl) return; } catch { return; }
      const gl = renderer.gl, scene = new Transform(), camera = new Camera(gl, { fov: 45, near: 0.1, far: 60 }), size = innerWidth < 768 ? 480 : 960;
      gl.clearColor(0, 0, 0, 0); gl.canvas.className = "absolute inset-0"; el.append(gl.canvas);
      const geometry = new Plane(gl, { widthSegments: 20, heightSegments: 20 });
      const cards = PICS.map((name, i) => {
        const texture = new Texture(gl, { generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR }), aspect = 1, img = new Image();
        const program = new Program(gl, { vertex, fragment, transparent: true, depthWrite: false, cullFace: false, uniforms: { tMap: { value: texture }, uCover: { value: [1, 1] }, uAlpha: { value: 0 }, uBlur: { value: 0 }, uAspect: { value: aspect }, uBend: { value: 0 }, uTime: { value: 0 }, uSeed: { value: i } } });
        const mesh = new Mesh(gl, { geometry, program }); mesh.setParent(scene);
        const card = { mesh, u: program.uniforms, aspect, ready: 0 };
        img.onload = () => { texture.image = img; const k = img.width / img.height / aspect; card.u.uCover.value = k > 1 ? [1 / k, 1] : [1, k]; card.ready = still ? 1 : 0.001; if (still) draw(); };
        img.src = `/img/${name}-${size}.webp`; return card;
      });
      let id = 0, last = 0, t = 0, pos = 0, bend = 0, seen = scrollY, mx = 0, my = 0, tall = false, wide = 1;
      const draw = () => {
        cards.forEach((c, i) => {
          const far = tall ? 15 : 26, p = (((i / cards.length + pos / far) % 1) + 1) % 1, z = far - p * (far - NEAR), h = tall ? 0.95 : 2.3, [sx, sy] = SPOT[i];
          // Posición en proporción a la pantalla: en compu, a los costados de la frase; en celular, arriba y abajo.
          c.mesh.position.set(sx * (tall ? 0.47 * TAN * wide * z : 0.6 * TAN * wide * z + h / 2 + 0.15), (tall ? (sy > 0 ? 0.57 : -0.33) : sy * 0.44) * TAN * z, -z); c.mesh.scale.set(h * c.aspect, h, h);
          c.u.uAlpha.value = Math.min(1, p / 0.3) * Math.min(1, Math.max(0, (z - NEAR) / 2.6)) * c.ready;
          c.u.uBlur.value = Math.max(0, 1 - p / 0.3) * 2 + Math.max(0, 1 - (z - NEAR) / 3.4) * 5; c.u.uBend.value = bend; c.u.uTime.value = still ? 0 : t;
        });
        renderer.render({ scene, camera });
      };
      const fit = () => { const w = el.clientWidth, h = el.clientHeight; tall = w < h; renderer.setSize(w, h); camera.perspective({ aspect: w / h }); wide = w / h; draw(); };
      const step = (now: number) => {
        const d = Math.min(0.05, (now - last) / 1000 || 0), s = scrollY - seen; last = now; seen = scrollY; t += d; pos += d * (tall ? 0.8 : 1.4) + s * (tall ? 0.005 : 0.009);
        bend += (Math.max(-0.5, Math.min(0.5, s * 0.012)) - bend) * 0.08; cards.forEach((c) => { if (c.ready) c.ready = Math.min(1, c.ready + d * 1.4); });
        camera.position.x += (mx * 0.25 - camera.position.x) * 0.04; camera.position.y += (my * 0.18 - camera.position.y) * 0.04; draw(); id = requestAnimationFrame(step);
      };
      const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth - 0.5; my = 0.5 - e.clientY / innerHeight; } };
      const ro = new ResizeObserver(fit); ro.observe(el);
      // Se frena cuando no está a la vista, para no gastar batería.
      const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(id); if (e.isIntersecting && !still) { last = performance.now(); seen = scrollY; id = requestAnimationFrame(step); } }); io.observe(el);
      addEventListener("pointermove", move, { passive: true });
      off = () => { cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); removeEventListener("pointermove", move); gl.canvas.remove(); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
    });
    return () => { dead = true; off(); };
  }, []);

  return <section ref={root} data-scene="d" data-theme="dark" className="gal" style={{ height: `${100 + (steps.length - 1) * 70}svh` }}>
    <div className="gal-stage"><div ref={stage} aria-hidden className="absolute inset-0" />
      <div className="gal-words">{steps.map((s, i) => <div key={i} className="gal-step" data-on={i === on || undefined} data-past={i < on || undefined}>{s}</div>)}</div>
      <div className="gal-foot">{children}</div></div>
  </section>;
}
