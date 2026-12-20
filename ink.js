// Print the animated scene in one screen-space pass. Sample depth as well
// as light so an ivory rib still gets a contour over a sunlit wall.
function inkRenderer(renderer, scene, camera) {
  const page = new T.Scene(),
    lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const size = new T.Vector2();
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
  });
  const mirror = new T.WebGLRenderTarget(540, 270, {
    depthTexture: new T.DepthTexture(540, 270),
  });
  // Drop the old framebuffer handles before Three creates a new context.
  renderer.domElement.addEventListener("webglcontextlost", () => {
    target.dispose();
    mirror.dispose();
  });
  const uniforms = {
    flip: { value: 0 },
    bendTaken: { value: 0 },
    displayCase: { value: 0 },
    colorMap: { value: target.texture },
    depthMap: { value: target.depthTexture },
    resolution: { value: size },
    scale: { value: 1 },
    clock: { value: 0 },
    rush: { value: 0 },
    impact: { value: 0 },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 coord; uniform float flip;
      void main(){ coord=vec2(mix(uv.x,1.-uv.x,flip),uv.y); gl_Position=vec4(position.xy,0.,1.); }
    `,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D colorMap,depthMap;
      uniform vec2 resolution;
      uniform float scale,clock,rush,impact,flip,displayCase,bendTaken;
      float luma(vec2 p) {
        return sqrt(dot(texture2D(colorMap,p).rgb,vec3(.25,.64,.11)));
      }
      float invZ(vec2 p) {return 1.0006254-texture2D(depthMap,p).x;}
      float hash(float n){return fract(sin(n*53.17)*17137.419);}
      // Opposite depth pairs cancel steep but planar slopes. Restrict
      // contact shading to nearby figures and reject background jumps.
      float foldShade(vec2 uv,vec2 d,float z){
        float a=(invZ(uv+d)-z)/z,b=(invZ(uv-d)-z)/z;
        return smoothstep(.005,.044,a+b)*(1.-smoothstep(.095,.24,max(abs(a),abs(b))));
      }
      void main(){
        vec2 p=coord,px=gl_FragCoord.xy/scale;
        vec2 dx=vec2(1.03*scale/resolution.x,0.);
        vec2 dy=vec2(0.,1.03*scale/resolution.y);
        float z=invZ(p),v=luma(p);
        if(displayCase>.5 && z<.0007){
          // Warm die-cut border on the miniatures, transparent over the panorama.
          vec2 a=dx*3., b=dy*3.;
          float m=max(max(invZ(p+a),invZ(p-a)),max(invZ(p+b),invZ(p-b)));
          a=dx*2.; b=dy*2.;
          m=max(m,max(max(invZ(p+a+b),invZ(p-a-b)),max(invZ(p+a-b),invZ(p-a+b))));
          gl_FragColor=m>.001? vec4(1.,1.,.94,1.):texture2D(colorMap,p);
          return;
        }
        float depthEdge=max(abs(invZ(p-dx)+invZ(p+dx)-2.*z),
                            abs(invZ(p-dy)+invZ(p+dy)-2.*z))/max(z,.002);
        float darkLine=max(abs(luma(p-dx)-luma(p+dx)),abs(luma(p-dy)-luma(p+dy)));
        float vinyl=1.-smoothstep(.3,.9,texture2D(colorMap,p).a);
        float contour=max(smoothstep(.016,.062,depthEdge),smoothstep(.13,.38,darkLine)*(.77-.49*vinyl)*(1.-smoothstep(.77,.99,v)));
        float value=smoothstep(.135,.96,v);
        // Oblique dot grid with a second family of strokes in deep shadow.
        vec2 sheet=mat2(.866,.5,-.5,.866)*px;
        vec2 cell=fract(sheet/3.48)-.5;
        float dotInk=1.-smoothstep(.48-.44*value,.65-.44*value,length(cell));
        float hatch=smoothstep(.5,.95,cos(sheet.x*1.54+sheet.y*.38));
        float gray=mix(.085,.99,value);
        float tone=mix(gray,1.-dotInk,.55*smoothstep(.055,.28,value)*(1.-smoothstep(.72,.97,value)));
        tone*=1.-.61*hatch*(1.-smoothstep(.18,.52,value));
        float outline=contour*mix(.19,1.,smoothstep(.0015,.006,z));
        vec3 color=pow(texture2D(colorMap,p).rgb,vec3(.4545));
        // Soft cel bands with a lightly printed shadow, retaining cheek and eye colours.
        float level=floor(value*5.)/5.;
        color=mix(color,vec3(.985,.956,.934),.025);
        color+=(1.-.87*vinyl)*(.18*(level-value+.09)+.24*(tone-gray));
        if(vinyl>.52 && flip<.5){
          float r=clamp(410.*z,2.,7.);
          float shade=foldShade(p,r*dx,z)+foldShade(p,r*dy,z)
            +foldShade(p,.56*r*(dx+dy),z)+foldShade(p,.56*r*(dx-dy),z);
          color*=1.-vec3(.039,.052,.043)*shade;
        }
        vec3 finalInk=color;
        finalInk=mix(finalInk,vec3(.04,.031,.054),outline);
        // Tapered lines point at the vanishing point and lengthen on impacts.
        vec2 q=p-vec2(.5,.68);
        float angle=atan(q.y,q.x)*41.;
        float seed=floor(angle);
        float lengthJitter=hash(seed*8.+floor(clock*7.));
        float border=max(abs(q.x)*2.,abs(q.y+.18)*2.);
        float k=smoothstep(.68+.29*lengthJitter-.39*impact,1.11,border);
        float line=1.-smoothstep(.012,.072,abs(fract(angle)-(.15+.7*hash(seed))));
        finalInk=mix(finalInk,vec3(hash(seed+4.)>.52?1.:0.),k*line*min(1.,rush+impact)*.58);
        float paper=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
        if(flip>.5){
          vec2 edge=min(coord,1.-coord)*resolution;
          float border=min(edge.x,edge.y);
          vec3 rim=mix(vec3(1.,.72,.13),vec3(.16,1.,.71),bendTaken);
          if(border<10.)finalInk=border<4.||border>=8.?vec3(.055,.09,.18):rim;
        }
        gl_FragColor=vec4(finalInk+.02*(paper-.5),1.);
      }
    `,
  });
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  plane.frustumCulled = false;
  page.add(plane);
  return (time, rush, impact, scout, home = false, bendTaken = false) => {
    uniforms.displayCase.value = home ? 1 : 0;
    uniforms.flip.value = 0;
    uniforms.colorMap.value = target.texture;
    uniforms.depthMap.value = target.depthTexture;
    renderer.getDrawingBufferSize(size);
    if (target.width !== size.x || target.height !== size.y)
      target.setSize(size.x, size.y);
    uniforms.scale.value = renderer.getPixelRatio();
    uniforms.clock.value = time;
    uniforms.rush.value = rush;
    uniforms.impact.value = impact;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(page, lens);
    if (scout) {
      renderer.setRenderTarget(mirror);
      renderer.render(scene, scout);
      uniforms.flip.value = 1;
      uniforms.bendTaken.value = +bendTaken;
      uniforms.scale.value = 1;
      uniforms.rush.value = uniforms.impact.value = 0;
      size.set(540, 270);
      uniforms.colorMap.value = mirror.texture;
      uniforms.depthMap.value = mirror.depthTexture;
      const w = Math.floor(
        Math.min(innerHeight * 0.48, innerWidth * 0.5, innerWidth - 210),
      );
      const inset = (side) =>
          parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue(
              `--safe-${side}`,
            ),
          ) || 0,
        left = inset("left"),
        right = inset("right");
      const width = Math.max(w, Math.min(140, innerWidth * 0.46)),
        h = Math.round(width * 0.5),
        x = Math.round(left + (innerWidth - left - right - width) / 2),
        y = Math.max(9, inset("top") + 9);
      renderer.setRenderTarget(null);
      renderer.setViewport(x, innerHeight - y - h, width, h);
      renderer.autoClear = false;
      renderer.render(page, lens);
      renderer.autoClear = true;
      renderer.setViewport(0, 0, innerWidth, innerHeight);
    }
  };
}
