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
  const uniforms = {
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
      varying vec2 coord;
      void main(){ coord=uv; gl_Position=vec4(position.xy,0.,1.); }
    `,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D colorMap,depthMap;
      uniform vec2 resolution;
      uniform float scale,clock,rush,impact;
      float luma(vec2 p) {
        return sqrt(dot(texture2D(colorMap,p).rgb,vec3(.25,.64,.11)));
      }
      float invZ(vec2 p) {return 1.0006254-texture2D(depthMap,p).x;}
      float hash(float n){return fract(sin(n*53.17)*17137.419);}
      void main(){
        vec2 p=coord,px=gl_FragCoord.xy/scale;
        vec2 dx=vec2(1.03*scale/resolution.x,0.);
        vec2 dy=vec2(0.,1.03*scale/resolution.y);
        float z=invZ(p),v=luma(p);
        float depthEdge=max(abs(invZ(p-dx)+invZ(p+dx)-2.*z),
                            abs(invZ(p-dy)+invZ(p+dy)-2.*z))/max(z,.002);
        float darkLine=max(abs(luma(p-dx)-luma(p+dx)),abs(luma(p-dy)-luma(p+dy)));
        float contour=max(smoothstep(.016,.062,depthEdge),smoothstep(.13,.38,darkLine)*.77*(1.-smoothstep(.77,.99,v)));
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
        color+=.18*(level-value+.09)+.24*(tone-gray);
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
        gl_FragColor=vec4(finalInk+.02*(paper-.5),1.);
      }
    `,
  });
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  plane.frustumCulled = false;
  page.add(plane);
  return (time, rush, impact) => {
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
  };
}
