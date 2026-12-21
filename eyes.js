// Portrait coordinates run down from the crown in 400 units per model unit.
// The gaze lives on the face mesh so the lid, ink and cornea stay registered
// through head turns. No eye meshes, per-frame texture uploads or new passes.
function trackSkylight(shader) {
  shader.vertexShader =
    "varying vec2 headFacing;\n" +
    shader.vertexShader.replace(
      "#include <project_vertex>",
      `
    #include <project_vertex>
    headFacing=normalize(normalMatrix[2]).xy;
  `,
    );
}
const polishedIris = `
  varying vec2 headFacing;
  float softCircle(vec2 p,float r,float aa){
    return 1.-smoothstep(r-aa,r+aa,length(p));
  }
  vec3 glassEye(vec2 p,vec3 color,vec3 fire,float pupil,float aa,float lightMask) {
    // p is the offset from the pupil in iris radii, positive down.
    float r=length(p);
    float a=atan(p.y,p.x+.00001);
    float grain=(sin(43.*a+3.*r)+sin(28.*a-7.*r)+.7*sin(71.*a+r))*.062;
    grain*=1.-smoothstep(.015,.072,aa);
    vec3 edge=vec3(.012,.007,.022);
    float dawn=smoothstep(-.27,.96,p.y);
    vec3 iris=mix(color*.14,color,.18+.82*dawn);
    iris+=fire*(.23+grain)*smoothstep(.06,.87,p.y);
    iris*=1.+grain;
    iris=mix(iris,edge,smoothstep(.83-aa,1.+aa,r));
    // Translucent ring below the pupil, shadow from the upper lid.
    iris+=fire*.26*smoothstep(.1,.91,p.y)*(1.-smoothstep(.014,.087,abs(r-.69)));
    iris=mix(iris,vec3(.008,.005,.017),softCircle(p*vec2(1.04,.93),pupil,aa));
    iris*=mix(.5,1.,lightMask);
    float sheen=softCircle(p+vec2(.06,.59),.83,.21);
    iris+=vec3(.036,.057,.097)*sheen*(1.-smoothstep(.6,.98,r));
    vec3 white=mix(vec3(.48,.36,.435),vec3(1.,.967,.928),lightMask);
    vec3 result=mix(white,iris,softCircle(p,1.,aa));
    // One broad skylight, a reflected pin light and a warm bounce.
    vec2 sky=p+vec2(.32,.36)+vec2(.26,-.22)*headFacing;
    result+=vec3(.16,.21,.31)*softCircle(sky,.23,.21);
    result=mix(result,vec3(1.28,1.27,1.22),softCircle(sky,.211,aa));
    result+=vec3(.87,.94,1.)*softCircle(sky+vec2(.23,-.297),.072,aa);
    result+=vec3(1.,.91,.61)*softCircle(p-vec2(.45,.446),.087,aa);
    return result;
  }
`;
const eyelids =
  polishedIris +
  `
  uniform vec4 gaze,aperture,style;
  uniform float outerLashes;
  uniform vec3 jewel,fire;
  // Character-specific profiles control canthus tilt, lid roundness,
  // lash weight, iris diameter, and the position of the two eye corners.
  vec3 portraitEye(vec3 skin, vec2 p){
    vec2 pix=fwidth(p);
    float aa=clamp(max(pix.x,pix.y)*.51,.7,12.);
    float s=sign(p.x);
    vec2 pt=vec2(abs(p.x),p.y)-aperture.xy;
    float x=pt.x/aperture.z;
    if(abs(x)>1.34||abs(pt.y)>110.)return skin;
    float u=clamp(x,-1.,1.);
    float arc=pow(max(0.,1.-u*u),style.y);
    float halfH=arc*aperture.w;
    float mid=style.x*u+style.w*(1.-arc);
    float lower=mid+.86*halfH;
    float upper=mix(lower-3.,mid-halfH*(1.+.07*u),gaze.z);
    lower-=6.*arc*(1.-gaze.z);
    float y=pt.y;
    float dist=max(max(upper-y,y-lower),(abs(x)-1.)*aperture.z);
    float width=(.37+.63*arc)*style.z*(1.+.25*u);
    float shadow=1.-smoothstep(2.,30.,abs(y-upper+4.));
    float mask=1.-smoothstep(.98,1.18,abs(x));
    skin*=1.-vec3(.067,.245,.245)*shadow*mask;
    float under=1.-smoothstep(2.,17.,abs(y-lower-2.));
    skin+=vec3(.068,.025,.025)*under*mask;
    vec3 ink=vec3(.018,.008,.022);
    if(dist<aa && gaze.z>.06){
      vec2 q=vec2(pt.x+8.-s*gaze.x,y+1.-gaze.y)/vec2(gaze.w,gaze.w*1.035);
      q.x*=s;
      vec3 eye=glassEye(q,jewel,fire,.58,aa/gaze.w,smoothstep(0.,31.,y-upper));
      eye*=1.-.22*pow(abs(u),3.);
      skin=mix(skin,eye,1.-smoothstep(-aa,aa,dist));
    }
    // Brow-side lash has a heavy brush start and a fine flick at its tip.
    float lowLine=1.-smoothstep(1.3-aa,2.3+aa,abs(y-lower));
    float lash=1.-smoothstep(width*.52-aa,width*.52+aa,abs(y-upper+width*.27));
    float lid=1.-smoothstep(1.-aa/aperture.z,1.+aa/aperture.z,abs(x));
    float flick=1.-smoothstep(1.-aa/9.,1.+aa/9.,abs(y-upper+(x-.95)*77.+3.)/(1.+7.*clamp((1.22-x)*4.,0.,1.)));
    flick*=smoothstep(.85,1.,x)*(1.-smoothstep(1.07,1.23,x))*gaze.z;
    if(outerLashes>.5 && x>.53 && x<1.18) {
      for(int j=0;j<3;j++){
        float t=float(j);
        vec2 v=vec2((x-.69-.096*t)*aperture.z,y-upper+6.);
        float reach=clamp(-v.y/(32.-2.*t),0.,1.);
        float d=length(v-vec2(reach*(8.+3.*t),reach*(-32.+2.*t)));
        flick=max(flick, (1.-smoothstep(3.-3.*reach-aa,4.-3.*reach+aa,d))*gaze.z);
      }
    }
    return mix(skin,ink,max(flick,lid*max(lash,lowLine*.82)));
  }
`;
function facePerformance(mat, id, small) {
  // centre, half-width, height, then tilt, curvature, ink, outer corner.
  const spec = [
    [137, 73, 94, 68, -6, 0.52, 12, 13, 0x2d81c4, 0x8eeafa, 65],
    [137, 77, 97, 53, -28, 0.74, 16, 5, 0x12a490, 0x73ffbd, 55],
    [140, 76, 99, 52, -14, 0.68, 16, 6, 0x9f5042, 0xffba66, 57],
    [137, 78, 87, 39, -6, 0.63, 13, -4, 0x8b8549, 0xfeda70, 50],
    [137, 74, 95, 49, -19, 0.68, 15, 1, 0x846036, 0xffcf65, 54],
  ][id];
  const gaze = new T.Vector4(0, 0, 1, spec[10]),
    resolve = { value: 0 };
  mat.onBeforeCompile = (shader) => {
    trackSkylight(shader);
    Object.assign(shader.uniforms, {
      outerLashes: { value: id === 2 ? 1 : 0 },
      gaze: { value: gaze },
      resolve,
      aperture: { value: new T.Vector4(...spec.slice(0, 4)) },
      style: { value: new T.Vector4(...spec.slice(4, 8)) },
      jewel: { value: new T.Color(spec[8]) },
      fire: { value: new T.Color(spec[9]) },
    });
    shader.fragmentShader =
      "uniform float resolve;\n" +
      eyelids +
      shader.fragmentShader
        .replace(
          "#include <map_fragment>",
          `
      vec2 fuv=vMapUv;
      vec2 portrait=vec2(fuv.x-.5,.5-fuv.y)*800.;
      vec4 paint=texture2D(map,fuv);
      // A second drawing of the mouth occupies the hidden back of the atlas.
      vec4 expression=texture2D(map,fuv+vec2(mix(-.33625,.33625,resolve),.67));
      vec2 margin=abs(portrait-vec2(0.,216.));
      float lipMask=(1.-smoothstep(85.,105.,margin.x))*(1.-smoothstep(32.,46.,margin.y));
      paint.rgb=mix(paint.rgb,expression.rgb,expression.a*lipMask);
      diffuseColor.rgb*=paint.rgb;
    `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
      vec3 keyDirection=normalize(vec3(-.5,.68,.59));
      float light=dot(normal,keyDirection);
      float front=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      float soft=smoothstep(-.27,.48,light);
      vec3 warm=mix(vec3(.82,.50,.46),vec3(1.02,1.,.99),soft);
      // Warm terminator and narrow sky rim on the convex edges of cheeks.
      vec3 skin=mix(diffuseColor.rgb*warm,outgoingLight,.19);
      skin+=vec3(.05,.012,.008)*(1.-soft)*paint.r;
      skin+=vec3(.105,.154,.23)*pow(1.-front,2.7)*paint.r;
      skin+=vec3(.16,.12,.087)*pow(max(0.,dot(normal,normalize(vec3(-.27,.29,.91)))),24.)*paint.r;
      outgoingLight=portraitEye(skin,portrait);
      #include <opaque_fragment>
      gl_FragColor.a=.25;
    `,
        );
  };
  if (small) return;
  return (run, lift, bank, yaw) => {
    const phase = time + id * 0.788,
      period = 3.7 + id * 0.372;
    const t = phase % period;
    // Close quickly, pause briefly and ease back open. Avoid hiding the
    // eyes during the short reverse shot and on the first pose of a run.
    const blink = run
      ? 0
      : T.MathUtils.smoothstep(t, 2.92, 2.997) *
        (1 - T.MathUtils.smoothstep(t, 3.016, 3.15));
    const glance = Math.tanh(sin(phase * 1.8) * 4);
    gaze.x = run
      ? bank * 13 - 26 * yaw
      : glance * 4.9 - 22 * Math.tanh(yaw * 1.7);
    gaze.y = run ? -2 - 5 * lift : 1.7 * cos(phase * 1.6);
    gaze.z =
      (1 - blink) * (run ? 0.91 + 0.09 * lift : 1 + 0.019 * sin(phase * 2.7));
    resolve.value = run ? 1 : 0;
  };
}

// Curved reflection bands stay near the edge of Zeke's wire frames.
function addSpectacles(head) {
  const glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 lens;
      varying float tilt;
      void main(){
        lens=uv*2.-1.;
        tilt=normalMatrix[2].x;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 lens;
      varying float tilt;
      void main(){
        float band=lens.x*.47+lens.y+tilt*.58;
        float glint=1.-smoothstep(.065,.1,abs(band-.65));
        glint+=.58*(1.-smoothstep(.012,.027,abs(band-.46)));
        float rim=smoothstep(.77,.96,length(lens));
        float alpha=.024+rim*.115+glint*.195;
        gl_FragColor=vec4(.76,.918,1.,alpha);
      }`,
  });
  const disk = new T.CircleGeometry(0.225, 48);
  for (const side of [-1, 1]) {
    const lens = new T.Mesh(disk, glass);
    lens.position.set(side * 0.337, -0.181, 0.954);
    head.add(lens);
  }
}
