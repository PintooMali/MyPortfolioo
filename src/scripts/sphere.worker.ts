// Draws the moon and the sun with WebGL, in a worker: starting WebGL and
// compiling shaders can take a second or more, and here that never holds up the
// page. The moon's surface comes from a picture (moon-map.webp) of three stacked
// grey maps: slope east, slope north and brightness.

export type SphereMessage = {
  /** Sent once, to begin. */
  start?: { canvas: OffscreenCanvas; moonMap: string };
  pixels?: number;
  light?: [x: number, y: number];
  sun?: boolean;
  /** Draw continuously; when false, only draw after a change. */
  running?: boolean;
  /** Hold the rotation, but keep following the light. */
  paused?: boolean;
};

const VERTEX = `attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}`;

const NOISE = `float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}
`;

/** Wraps a body's colours in the shared sphere geometry and glow falloff. */
const shader = (body: string, helpers = "") => `precision highp float;varying vec2 v;
uniform sampler2D map;uniform float t,px;uniform vec2 light;
${helpers}const float R=.62;
void main(){vec2 p=v/R;float r2=dot(p,p),r=sqrt(r2);
vec3 L=normalize(vec3(light,.62));float edge=1.-smoothstep(.72,1.,length(v));
vec3 col=vec3(0.);float a=0.;
vec3 n=vec3(p,sqrt(max(0.,1.-r2)));float s=t*.035,cs=cos(s),sn=sin(s);
vec3 m=vec3(cs*n.x+sn*n.z,n.y,cs*n.z-sn*n.x);
float disc=1.-smoothstep(1.-px*1.6,1.,r);float d=max(r-1.,0.);
${body}
gl_FragColor=vec4(min(col,vec3(1.)),min(a,1.));}`;

const MOON = shader(` if(disc>0.){vec2 at=vec2(atan(m.x,m.z)/6.2831853+.5,clamp(asin(clamp(m.y,-1.,1.))/3.14159265+.5,.002,.998)/3.);
  vec3 q=vec3(texture2D(map,at+vec2(0.,.6666667)).r,texture2D(map,at+vec2(0.,.3333333)).r,texture2D(map,at).r);
  vec3 e=normalize(vec3(m.z,0.,-m.x)+1e-5),b=cross(m,e);vec2 g=(q.xy-.5)*4.;
  vec3 N=normalize(m-e*g.x*.6-b*g.y*.6);N=vec3(cs*N.x-sn*N.z,N.y,sn*N.x+cs*N.z);
  float lit=max(dot(N,L),0.)*smoothstep(-.12,.22,dot(n,L));
  col=q.z*(vec3(1.12,1.05,.93)*pow(lit,.9)+vec3(.05,.07,.19));
  col+=vec3(.35,.42,.95)*pow(1.-n.z,3.5)*(.16+.5*max(dot(n,L),0.));a=disc;col*=a;}
 float g=(exp(-d*7.)*.42+exp(-d*2.2)*.16)*(.45+.55*max(dot(p/max(r,.001),normalize(L.xy)),0.))*edge*(1.-disc);
 col+=vec3(.72,.78,1.)*g;a+=g*.55;`);

const SUN = shader(` if(disc>0.){float w=fbm(m*2.6+vec3(0.,t*.05,0.));float f=fbm(m*4.2+w*2.4+vec3(t*.07,0.,-t*.04));f=smoothstep(.22,.78,f);
  col=mix(vec3(1.,.5,.04),vec3(1.,.93,.52),f);col=mix(col,vec3(1.,.72,.2),pow(1.-n.z,2.2)*.75);col+=.14*n.z;a=disc;col*=a;}
 vec2 u=p/max(r,.001);float ray=noise(vec3(u*3.2,t*.16))*.6+noise(vec3(u*8.,t*.22+4.))*.4;
 float g=(exp(-d*5.5)*.75+exp(-d*1.9)*.42*(.45+ray))*edge*(1.-disc);col+=vec3(1.,.86,.5)*g;a+=g;`, NOISE);

const state = { pixels: 0, light: [-0.62, 0.5], sun: false, running: false, paused: false };
const eased = [...state.light];
let draw: (() => void) | undefined;
let time = 0;
let last = 0;
let frame = 0;

function loop(now: number) {
  const step = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (!state.paused) time += step;
  const ease = 1 - Math.exp(-step * 5);
  eased.forEach((value, i) => (eased[i] = value + (state.light[i] - value) * ease));
  draw?.();
  frame = requestAnimationFrame(loop);
}

async function begin({ canvas, moonMap }: NonNullable<SphereMessage["start"]>) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return;
  const parallel = gl.getExtension("KHR_parallel_shader_compile");

  const compile = async (fragment: string) => {
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const part = gl.createShader(type)!;
      gl.shaderSource(part, source);
      gl.compileShader(part);
      gl.attachShader(program, part);
    }
    gl.bindAttribLocation(program, 0, "a");
    gl.linkProgram(program);
    while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
      await new Promise((done) => setTimeout(done, 30));
    }
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`Shader: ${gl.getProgramInfoLog(program)} ${gl.getAttachedShaders(program)?.map((s) => gl.getShaderInfoLog(s)).join(" ")}`);
    const at = (name: string) => gl.getUniformLocation(program, name);
    return { program, t: at("t"), px: at("px"), light: at("light") };
  };

  const picture = await fetch(moonMap).then((response) => response.blob());
  const map = await createImageBitmap(picture, { imageOrientation: "flipY", colorSpaceConversion: "none" });
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  type Body = Awaited<ReturnType<typeof compile>>;
  const bodies: { moon?: Body; sun?: Body } = {};
  draw = () => {
    const body = state.sun ? bodies.sun : bodies.moon;
    if (!body || !state.pixels) return;
    if (canvas.width !== state.pixels) {
      canvas.width = canvas.height = state.pixels;
      gl.viewport(0, 0, state.pixels, state.pixels);
    }
    gl.useProgram(body.program);
    gl.uniform1f(body.t, time);
    gl.uniform1f(body.px, 2 / (state.pixels * 0.62));
    gl.uniform2f(body.light, eased[0], eased[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // The one on show first, then the other, ready for the switch.
  for (const name of state.sun ? (["sun", "moon"] as const) : (["moon", "sun"] as const)) {
    bodies[name] = await compile(name === "sun" ? SUN : MOON);
    draw();
    postMessage(name);
  }
}

addEventListener("message", ({ data }: MessageEvent<SphereMessage>) => {
  const { start, ...changes } = data;
  const wasRunning = state.running;
  Object.assign(state, changes);
  if (start) begin(start).catch((error) => console.warn("The still picture stays:", error));
  if (state.running && !wasRunning) {
    last = performance.now();
    frame = requestAnimationFrame(loop);
  } else if (!state.running) {
    cancelAnimationFrame(frame);
    draw?.();
  }
});
