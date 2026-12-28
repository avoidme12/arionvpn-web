import * as T from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const vertexShader = `
    varying vec3 p;
    varying vec2 coords;
    void main() {
        p = position;
        coords = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
    }
`;

// Both surfaces use the same local light direction and radial density profile.
const common = `
    varying vec3 p;
    varying vec2 coords;
    uniform vec3 sun;
    uniform vec3 eye;
    uniform sampler2D profile;
    float density(float r) {
        return texture2D(profile, vec2(clamp((r-1.19)/.92,0.,1.),.5)).r;
    }
`;

function ringTexture() {
    const data = new Uint8Array(2048);
    for (let i=0; i<data.length; i++) {
        const u = i / (data.length-1);
        const bands = .67 + .13*Math.sin(i*.038) + .09*Math.cos(i*.13)
            + .12*Math.sin(i*.81) + .09*Math.sin(i*3.1) + .1*Math.cos(i*.009);
        const weight = u < .18 ? .24 : u < .64 ? 1 : u < .69 ? .035 : u < .91 ? .61
            : u < .92 ? .05 : u < .954 ? .55 : u < .99 ? 0 : .82;
        data[i] = Math.min(255, 255 * bands * weight * Math.min(1,i/70,(2047-i)/4));
    }
    const texture = new T.DataTexture(data, data.length, 1, T.RedFormat);
    texture.magFilter = T.LinearFilter;
    texture.minFilter = T.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;
    return texture;
}

export function mountSpace(canvas: HTMLCanvasElement, stage: HTMLElement) {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const lite = window.__lite || matchMedia("(max-width: 700px)").matches;
    const renderer = new T.WebGLRenderer({ canvas, antialias:true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.4 : 1.65));
    renderer.toneMapping = T.ReinhardToneMapping;
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-1,1,1,-1,.1,80);
    camera.position.z = 20;
    const system = new T.Group();
    const tilt = new T.Group();
    scene.add(system);
    system.add(tilt);

    const profile = ringTexture();
    const loader = new T.TextureLoader();
    const clouds = loader.load("/atmosphere.webp", invalidate);
    const rock = loader.load("/regolith.webp", invalidate);
    clouds.wrapS = rock.wrapS = T.RepeatWrapping;
    const uniforms = {
        sun: {value:new T.Vector3()}, eye:{value:new T.Vector3()},
        profile:{value:profile}, clouds:{value:clouds}, spin:{value:0}
    };
    const sphere = new T.SphereGeometry(1,128,80);
    const atmosphere = new T.ShaderMaterial({
        uniforms, vertexShader,
        fragmentShader:common + `
            uniform sampler2D clouds;
            uniform float spin;
            void main() {
                vec3 n = normalize(p);
                float albedo = texture2D(clouds,coords+vec2(spin,0.)).r;
                float toRing = -p.y / max(.001,sun.y);
                float shade = toRing > 0. ? density(length(p+sun*toRing)) : 0.;
                float light = max(0.,dot(n,sun)+.045);
                float rim = pow(1.-max(0.,dot(n,eye)),4.);
                float value = (.007 + 2.3*light*(1.-shade*.94))*albedo*albedo;
                value += rim*(.031+2.2*light);
                gl_FragColor = vec4(vec3(value),1.);
            }
        `
    });
    tilt.add(new T.Mesh(sphere,atmosphere));
    const disk = new T.RingGeometry(1.19,2.11,384);
    disk.rotateX(-Math.PI/2);
    const ice = new T.ShaderMaterial({
        uniforms,vertexShader,side:T.DoubleSide,transparent:true,depthWrite:false,
        fragmentShader:common + `
            void main() {
                float t = max(0.,dot(-p,sun));
                float shadow = smoothstep(.96,1.04,length(p+t*sun));
                float d = density(length(p));
                float edge = 1.-smoothstep(.0,.06,abs(length(p)-1.77));
                float value = (.018+shadow*(.10+d*.81+edge*.36));
                gl_FragColor=vec4(vec3(value),min(1.,d*1.22));
            }
        `
    });
    tilt.add(new T.Mesh(disk,ice));
    const key = new T.DirectionalLight(0xffffff,5);
    scene.add(key,new T.AmbientLight(0xffffff,.025));
    const stone = new T.MeshStandardMaterial({map:rock,bumpMap:rock,bumpScale:.011,roughness:1});
    const near = new T.Mesh(sphere,stone);
    const far = near.clone();
    near.scale.setScalar(.177);
    far.scale.setScalar(.082);
    system.add(near,far);

    const positions = [];
    let seed = 8723;
    const random = () => (seed = seed*16807%2147483647)/2147483647;
    for(let i=0;i<2200;i++) positions.push(random()*16-8,random()*10-5,-2-random()*6);
    const dust = new T.BufferGeometry();
    dust.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    const stars = new T.PointsMaterial({color:0x666666,size:1.05,sizeAttenuation:false});
    const sky = new T.Points(dust,stars);
    scene.add(sky);

    const hdr = !lite && renderer.extensions.has("EXT_color_buffer_float");
    const composer = hdr ? new EffectComposer(renderer) : null;
    const bloom = composer && new UnrealBloomPass(new T.Vector2(1,1),.087,.29,.78);
    const output = composer && new OutputPass();
    if(composer && bloom && output) {
        composer.addPass(new RenderPass(scene,camera));
        composer.addPass(bloom);
        composer.addPass(output);
    }
    tilt.rotation.set(.24,0,.43,"ZXY");
    const inverse = tilt.quaternion.clone().invert();
    key.position.set(-.84,1.1,-.56).normalize();
    uniforms.sun.value.copy(key.position).applyQuaternion(inverse);
    uniforms.eye.value.set(0,0,1).applyQuaternion(inverse);
    near.position.set(1.13,-.79,2.5);
    far.position.set(-1.39,.91,-2);
    let time=0, last=0, visible=false, disposed=false;
    function draw(now:number) {
        const dt = last ? Math.min((now-last)/1000,.05) : 0;
        last=now;
        time += dt;
        uniforms.spin.value = (time / 90) % 1;
        near.rotation.y = time*.045;
        far.rotation.y = -time*.03;
        if(composer) composer.render(dt);
        else renderer.render(scene,camera);
        if (!canvas.dataset.ready) { canvas.dataset.ready = "true"; canvas.style.opacity = "1"; }
    }
    function invalidate() {
        if(!disposed && visible && reduced.matches) draw(last);
    }
    function resize() {
        const box = canvas.getBoundingClientRect();
        const slot = stage.getBoundingClientRect();
        const stacked = slot.width > box.width * .65;
        const unit = Math.min(slot.width*(stacked ? .28 : .34),slot.height*.355,box.height*.344);
        if(unit<=0) return;
        const w = Math.round(box.width), h = Math.round(box.height);
        camera.left=-w/(2*unit); camera.right=-camera.left;
        camera.top=h/(2*unit); camera.bottom=-camera.top;
        camera.updateProjectionMatrix();
        system.position.set((slot.left+slot.width/2-box.left-w/2)/unit,
            (box.top+h/2-slot.top-slot.height/2)/unit,0);
        renderer.setSize(w,h,false);
        composer?.setSize(w,h);
        invalidate();
    }
    function sync(){
        last=0;
        renderer.setAnimationLoop(visible && !document.hidden && !reduced.matches ? draw : null);
        invalidate();
    }
    const observer = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    observer.observe(canvas);
    const size = new ResizeObserver(resize);
    size.observe(canvas);
    size.observe(stage);
    resize();
    document.addEventListener("visibilitychange",sync);
    reduced.addEventListener("change",sync);
    return ()=>{
        disposed=true;
        renderer.setAnimationLoop(null);
        observer.disconnect();
        size.disconnect();
        document.removeEventListener("visibilitychange",sync);
        reduced.removeEventListener("change",sync);
        for(const resource of [sphere,disk,dust,atmosphere,ice,stone,stars,profile,clouds,rock,bloom,output,composer,renderer]) resource?.dispose();
    };
}


