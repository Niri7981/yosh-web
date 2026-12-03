import {
  Camera, Color, DoubleSide, Material, Mesh, MeshBasicMaterial, PlaneGeometry, Scene,
  ShaderMaterial, Vector2, WebGLRenderTarget,
  type Object3D, type WebGLRenderer,
} from "three";

const paper = ["CBBBA4", "DED1BD", "E8DBC7", "EBDFCD", "F2E8D9", "F4EBDC", "F9F1E4", "FBF3E6"];

// The Blender export carries both the artist's wash masks (vertex colours) and
// actual engraved strokes. All of them deform with the same shape keys.
export function applyPerformanceInk(root: Object3D) {
  const wash = new ShaderMaterial({
    vertexColors: true,
    uniforms: {
      tones: { value: paper.map(hex => new Color("#" + hex)) },
      stops: { value: [0, .11, .24, .40, .53, .71, .90, 1] },
      walnut: { value: new Color(0xc3b198) },
    },
    vertexShader: `
      #include <common>
      #include <morphtarget_pars_vertex>
      #include <skinning_pars_vertex>
      varying vec3 worldNormal;
      varying vec3 pigment;
      void main() {
        #include <beginnormal_vertex>
        #include <morphnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <morphtarget_vertex>
        #include <skinning_vertex>
        pigment = color.rgb;
        worldNormal = inverseTransformDirection(normalize(normalMatrix * objectNormal), viewMatrix);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.);
      }`,
    fragmentShader: `
      varying vec3 worldNormal;
      varying vec3 pigment;
      uniform vec3 tones[8];
      uniform float stops[8];
      uniform vec3 walnut;
      void main() {
        vec3 n = normalize(worldNormal);
        float light = .13 + .81 * max(dot(n, normalize(vec3(2.8, 5.6, 4.))), 0.)
                          + .16 * max(dot(n, normalize(vec3(-3., 2.1, -1.))), 0.);
        float value = mix(light, pigment.g, pigment.r);
        vec3 tint = tones[0];
        for (int i = 1; i < 8; ++i) {
          tint = mix(tint, tones[i], smoothstep(stops[i-1], stops[i], value));
        }
        gl_FragColor = vec4(tint * mix(vec3(1.), walnut, pigment.b), 1.);
      }`,
  });

  const inks = new Map<Material, MeshBasicMaterial>();
  function materialFor(original: Material, hasPigment: boolean) {
    if (hasPigment && /wash|warm.ivory/i.test(original.name)) return wash;
    const existing = inks.get(original);
    if (existing) return existing;
    const emissive = "emissive" in original && original.emissive instanceof Color ? original.emissive : null;
    const color = "color" in original && original.color instanceof Color ? original.color : 0x584c40;
    const ink = new MeshBasicMaterial({
      color: emissive?.getHex() ? emissive : color, side: DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, toneMapped: false,
    });
    inks.set(original, ink);
    return ink;
  }

  const originals = new Map<Mesh, Material | Material[]>();
  root.traverse(mesh => {
    if (!(mesh instanceof Mesh)) return;
    originals.set(mesh, mesh.material);
    const hasPigment = mesh.geometry.hasAttribute("color");
    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map(material => materialFor(material, hasPigment))
      : materialFor(mesh.material, hasPigment);
  });
  return () => {
    originals.forEach((material, mesh) => { mesh.material = material; });
    wash.dispose();
    inks.forEach(ink => ink.dispose());
  };
}

export function createPerformanceOutline(renderer: WebGLRenderer) {
  const target = new WebGLRenderTarget(1, 1, { samples: Math.min(4, renderer.capabilities.maxSamples) });
  const delta = new Vector2();
  const material = new ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { image: { value: target.texture }, delta: { value: delta }, ink: { value: new Color(0x584c40) } },
    vertexShader: `varying vec2 v;
      void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `
      varying vec2 v;
      uniform sampler2D image;
      uniform vec2 delta;
      uniform vec3 ink;
      void main() {
        vec4 p = texture2D(image, v);
        float a = p.a;
        for (int i = 0; i < 12; ++i) {
          float t = float(i) * .5235988;
          a = max(a, texture2D(image, v + delta * vec2(cos(t), sin(t))).a);
        }
        float edge = max(0., a - p.a);
        gl_FragColor = vec4((p.rgb + ink * edge) / max(a, .000001), a);
        #include <colorspace_fragment>
      }`,
  });
  const paperScene = new Scene();
  const camera = new Camera();
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  paperScene.add(quad);
  const size = new Vector2();
  return {
    resize(lineWidth: number) {
      renderer.getDrawingBufferSize(size);
      target.setSize(size.x, size.y);
      const width = lineWidth * renderer.getPixelRatio();
      delta.set(width / size.x, width / size.y);
    },
    render(scene: Scene, actorCamera: Camera) {
      renderer.setRenderTarget(target);
      renderer.render(scene, actorCamera);
      renderer.setRenderTarget(null);
      renderer.render(paperScene, camera);
    },
    dispose() {
      target.dispose();
      material.dispose();
      quad.geometry.dispose();
    },
  };
}
