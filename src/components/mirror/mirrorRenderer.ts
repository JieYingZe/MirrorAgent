import type { BustCloud } from '../../utils/mirror/bustCloud'
import type { FigureUniforms } from '../../utils/mirror/figures'

/**
 * 镜中人的 WebGL 绘制层（M01）。
 *
 * 只负责「给定一组外观参数，画一帧」：不认识剧情、不认识变量、不管时间推进。
 * 一次绘制可以有多尊人像（对照场景与镜像困局需要两尊），每尊各自一组参数。
 */

const VERTEX = `
precision highp float;
attribute vec3 aPos;
attribute vec3 aNormal;
attribute vec3 aRing;
attribute vec4 aSeed;
attribute vec3 aTrait;
uniform float uTime, uAspect, uPixels;
uniform vec2 uCenter;
uniform float uScale, uYaw, uPitch, uRoll;
uniform float uFormation, uOrder, uDrift, uWarmth, uClarity, uGaze, uAlert, uDissolve, uPulse, uIntensity;
varying vec3 vColor;
varying float vAlpha;

mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 rotZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}

void main(){
  float order = aTrait.y;
  float formed = smoothstep(order*0.78, order*0.78+0.24, uFormation);

  // 每个点的重心在自由位置与扫描线之间移动。
  float snap = clamp(uOrder*1.35 - aSeed.y*0.35, 0., 1.);
  vec3 body = mix(aPos, aRing, snap);

  // 未成形：绕着人像缓慢漂移的雾。
  float t = uTime*0.12;
  vec3 wander = vec3(
    sin(t*(0.7+aSeed.x)+aSeed.z*31.4),
    cos(t*(0.6+aSeed.y)+aSeed.w*27.1),
    sin(t*(0.5+aSeed.z)+aSeed.x*19.7));
  vec3 cloud = aPos*vec3(1.12,1.04,1.12) + (aSeed.xyz-0.5)*vec3(1.5,1.2,1.2) + wander*0.22;

  // 已成形的点仍然可以不服从：少数点一直飘在轮廓外面。
  float stray = step(0.955 - uDrift*0.09, aSeed.w);
  vec3 breath = aNormal*(0.006*sin(uTime*0.9 + aPos.y*2.6));
  vec3 loose = wander*(0.012 + 0.03*uDrift) + stray*uDrift*(aNormal*(0.16+0.42*aSeed.x) + wander*0.12);
  if (aTrait.x > 0.5) { loose = vec3(0.); }
  vec3 p = mix(cloud, body + breath*(1.-uOrder*0.7) + loose*(1.-uOrder*0.55), formed);

  // 散去：从一侧开始被带走。
  float leave = smoothstep(0., 1., clamp(uDissolve*1.9 - (0.5 - aPos.x*0.36) - aSeed.x*0.35, 0., 1.));
  p += leave*vec3(1.1+aSeed.y*1.7, 0.35+aSeed.z*1.1, -0.3+aSeed.w) ;

  // 绕颈部转头，肩膀几乎不动。
  float turn = smoothstep(-1.55, -0.75, p.y);
  mat3 rot = rotZ(uRoll*turn)*rotX(uPitch*turn)*rotY(uYaw*(0.16+0.84*turn));
  vec3 pivot = vec3(0., -0.7, -0.12);
  vec3 world = rot*(p-pivot)+pivot;
  vec3 n = normalize(rot*aNormal);

  float persp = 1./(1. - world.z*0.13);
  vec2 clip = uCenter + vec2(world.x/uAspect, world.y)*uScale*persp;
  gl_Position = vec4(clip, 0., 1.);

  float facing = n.z;
  float front = smoothstep(-0.12, 0.3, facing);
  vec3 keyDir = normalize(vec3(-0.60, 0.20, 0.77));
  float key = max(dot(n, keyDir), 0.);
  float rim = pow(1.-clamp(abs(facing),0.,1.), 2.6);
  float rimLeft = rim*smoothstep(-0.1,-0.7,n.x);
  float rimRight = rim*smoothstep(0.1,0.7,n.x);
  float ao = aTrait.z;
  float shade = mix(ao, ao*ao, 0.25+0.6*uClarity);
  float shape = (0.045 + pow(key, mix(1.2, 2.0, uClarity))*mix(0.8,1.15,uClarity))*shade + (rimLeft*0.5 + rimRight*0.32)*ao;
  float light = mix(0.3, shape*front + 0.02, formed);

  // 扫过的光。
  float band = exp(-pow((p.y - mix(1.4,-2.2,uPulse))*3.2, 2.))*step(0.001,uPulse)*step(uPulse,0.999);
  light += band*0.55*front;

  float fade = smoothstep(-2.05, -1.35, p.y);
  float twinkle = 0.82 + 0.18*sin(uTime*(0.8+aSeed.x*1.6)+aSeed.y*40.);

  vec3 cool = vec3(0.60,0.735,1.0);
  vec3 pale = vec3(0.90,0.945,1.0);
  vec3 warm = vec3(1.0,0.845,0.70);
  vec3 col = mix(cool, pale, clamp(light*1.1,0.,1.));
  col = mix(col, warm*(0.72+0.28*light), uWarmth*0.62);
  col = mix(col, vec3(1.0,0.40,0.33), uAlert*clamp(rimRight*1.7 + smoothstep(0.15,0.95,n.x)*0.55,0.,1.));
  light += uAlert*rimRight*0.4;

  float alpha = light*twinkle*fade*mix(0.6,1.,formed)*(1.-leave*0.92)*uIntensity;
  float size = mix(1.25, 1.65+light*1.15, formed)*(0.82+0.36*aSeed.z)*persp;

  if (aTrait.x > 0.5) {
    alpha = uGaze*formed*front*(1.-leave)*uIntensity*1.15;
    col = mix(vec3(0.93,0.97,1.), vec3(1.,0.72,0.64), uAlert*0.7);
    size = 1.7;
  }

  vColor = col;
  vAlpha = alpha;
  gl_PointSize = max(size*uPixels*uScale, 1.0);
}`

const FRAGMENT = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
void main(){
  vec2 d = gl_PointCoord-0.5;
  float r = dot(d,d)*4.;
  if (r > 1.) discard;
  float a = vAlpha*(1.-r)*(1.-r*0.4);
  gl_FragColor = vec4(vColor*a, a);
}`

const UNIFORM_NAMES = [
  'uTime', 'uAspect', 'uPixels', 'uCenter', 'uScale', 'uYaw', 'uPitch', 'uRoll', 'uFormation',
  'uOrder', 'uDrift', 'uWarmth', 'uClarity', 'uGaze', 'uAlert', 'uDissolve', 'uPulse', 'uIntensity',
] as const

type UniformName = (typeof UNIFORM_NAMES)[number]

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)

  if (!shader) throw new Error('无法创建着色器')

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
    throw new Error(gl.getShaderInfoLog(shader) ?? '着色器编译失败')
  }

  return shader
}

export class MirrorRenderer {
  readonly canvas: HTMLCanvasElement
  private readonly gl: WebGLRenderingContext
  private readonly uniforms: Record<UniformName, WebGLUniformLocation | null>
  private readonly cloud: BustCloud

  /** 拿不到 WebGL 时抛错，由调用方降级为只有背景图。 */
  constructor(canvas: HTMLCanvasElement, cloud: BustCloud, keepBuffer = false) {
    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
      preserveDrawingBuffer: keepBuffer,
    })

    if (!gl) throw new Error('WebGL 不可用')

    this.canvas = canvas
    this.gl = gl
    this.cloud = cloud

    const program = gl.createProgram()

    if (!program) throw new Error('无法创建着色程序')

    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(program)
    gl.useProgram(program)

    const attributes: Array<[string, Float32Array, number]> = [
      ['aPos', cloud.positions, 3],
      ['aNormal', cloud.normals, 3],
      ['aRing', cloud.rings, 3],
      ['aSeed', cloud.seeds, 4],
      ['aTrait', cloud.traits, 3],
    ]

    for (const [name, data, size] of attributes) {
      const location = gl.getAttribLocation(program, name)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      gl.enableVertexAttribArray(location)
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0)
    }

    this.uniforms = Object.fromEntries(
      UNIFORM_NAMES.map((name) => [name, gl.getUniformLocation(program, name)]),
    ) as Record<UniformName, WebGLUniformLocation | null>

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    gl.clearColor(0, 0, 0, 0)
  }

  resize(width: number, height: number): void {
    if (this.canvas.width === width && this.canvas.height === height) return

    this.canvas.width = width
    this.canvas.height = height
    this.gl.viewport(0, 0, width, height)
  }

  /** `density` 是要画的点的比例，低端设备上用来换帧率。 */
  render(figures: readonly FigureUniforms[], time: number, density = 1): void {
    const { gl, uniforms, canvas, cloud } = this

    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1f(uniforms.uTime, time)
    gl.uniform1f(uniforms.uAspect, canvas.width / Math.max(canvas.height, 1))

    for (const figure of figures) {
      if (figure.intensity <= 0.004) continue

      gl.uniform2f(uniforms.uCenter, figure.centerX, figure.centerY)
      // 点的大小跟着人像的屏幕尺寸走，放大缩小时疏密观感不变。
      gl.uniform1f(uniforms.uPixels, canvas.height / 430)
      gl.uniform1f(uniforms.uScale, figure.scale)
      gl.uniform1f(uniforms.uYaw, figure.yaw)
      gl.uniform1f(uniforms.uPitch, figure.pitch)
      gl.uniform1f(uniforms.uRoll, figure.roll)
      gl.uniform1f(uniforms.uFormation, figure.formation)
      gl.uniform1f(uniforms.uOrder, figure.order)
      gl.uniform1f(uniforms.uDrift, figure.drift)
      gl.uniform1f(uniforms.uWarmth, figure.warmth)
      gl.uniform1f(uniforms.uClarity, figure.clarity)
      gl.uniform1f(uniforms.uGaze, figure.gaze)
      gl.uniform1f(uniforms.uAlert, figure.alert)
      gl.uniform1f(uniforms.uDissolve, figure.dissolve)
      gl.uniform1f(uniforms.uPulse, figure.pulse)
      gl.uniform1f(uniforms.uIntensity, figure.intensity)
      gl.drawArrays(gl.POINTS, 0, Math.floor(cloud.count * density))
    }
  }

  destroy(): void {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
