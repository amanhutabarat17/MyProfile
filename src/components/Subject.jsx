import { useEffect, useRef, useState } from "react";
import { state, subscribe } from "../lib/engine";
import { asset } from "../lib/asset";

/* Subjek dirender dengan WebGL: rim light, ambient occlusion, dan color grading
   dihitung per piksel berdasarkan posisi kursor. */
const VERT = `
attribute vec2 p; varying vec2 uv;
void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

const FRAG = `
precision mediump float;
varying vec2 uv;
uniform sampler2D img, nmap;
uniform vec2 light;     // posisi cahaya dalam satuan tinggi gambar
uniform float aspect;
void main(){
  vec4 c = texture2D(img, uv);
  if (c.a < .01) discard;
  vec3 n = texture2D(nmap, uv).rgb;
  vec2 slope = n.xy*2. - 1.;
  float edge = clamp(length(slope)*1.15, 0., 1.);
  vec2 toL = light - vec2(uv.x*aspect, uv.y);
  float dist = length(toL);
  vec2 dir = toL / max(dist, .001);
  float facing = dot(slope / max(length(slope), .001), dir);

  // grading: samakan dengan langit mendung di panorama
  float lum = dot(c.rgb, vec3(.299,.587,.114));
  vec3 col = mix(vec3(lum), c.rgb, .94);
  col = mix(col*vec3(.90,.95,1.02), col*vec3(1.05,1.0,.93), smoothstep(.15,.75,lum));
  col *= mix(1., n.b, .62);                                   // ambient occlusion
  col += vec3(.05,.065,.075) * (1.-smoothstep(0.,.45,lum));   // haze mengangkat hitam
  col *= .84 + .30 * smoothstep(1.1, 0., dist);               // cahaya utama

  float rim = pow(edge, 2.2) * smoothstep(0., .85, facing);
  col += vec3(1.0,.80,.46) * rim * 1.05;
  float sky = pow(edge, 3.0) * smoothstep(.1, 1., -slope.y);
  col += vec3(.55,.66,.74) * sky * .28;                       // pantulan langit
  gl_FragColor = vec4(col*c.a, c.a);
}`;

const load = (src) => new Promise((ok, fail) => {
  const i = new Image();
  i.onload = () => ok(i); i.onerror = fail; i.src = src;
});

export default function Subject({ alt }) {
  const ref = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { premultipliedAlpha: true });
    if (!gl) { setFallback(true); return; }
    let off, dead = false;

    Promise.all([load(asset("/assets/diorama/subject.webp")), load(asset("/assets/diorama/subject-normal.webp"))])
      .then(([img, normal]) => {
        if (dead) return;
        const prog = gl.createProgram();
        for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
          const s = gl.createShader(type);
          gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(prog, s);
        }
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { setFallback(true); return; }
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        [img, normal].forEach((source, i) => {
          gl.activeTexture(gl.TEXTURE0 + i);
          gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        });
        gl.uniform1i(gl.getUniformLocation(prog, "img"), 0);
        gl.uniform1i(gl.getUniformLocation(prog, "nmap"), 1);
        const aspect = img.width / img.height;
        gl.uniform1f(gl.getUniformLocation(prog, "aspect"), aspect);
        const uLight = gl.getUniformLocation(prog, "light");

        off = subscribe(() => {
          const r = canvas.getBoundingClientRect();
          if (r.bottom < 0 || !r.height) return;
          const dpr = Math.min(window.devicePixelRatio, 2);
          const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
          if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
          gl.uniform2f(uLight, (state.lx - r.left) / r.height, (state.ly - r.top) / r.height);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        });
      })
      .catch(() => setFallback(true));

    return () => { dead = true; off?.(); };
  }, []);

  if (fallback) return <img className="subject-img" src={asset("/assets/diorama/subject.webp")} alt={alt} />;
  return <canvas ref={ref} className="subject-img" role="img" aria-label={alt} />;
}
