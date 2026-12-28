import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

import { tunnel } from "./tunnel";

export type Model = "tunnel" | "core" | "satellite" | "horizon";

function mesh(parent: T.Object3D, geometry: T.BufferGeometry, material: T.Material, x=0,y=0,z=0) {
    const object = new T.Mesh(geometry,material);
    object.position.set(x,y,z);
    parent.add(object);
    return object;
}

function alloy(color:number, roughness=.35) {
    return new T.MeshStandardMaterial({color,roughness,metalness:.48});
}

function core(scene:T.Scene) {
    const mount = new T.Group();
    scene.add(mount);
    const top = alloy(0x444444);
    const silver = alloy(0xdadada,.27);
    const black = alloy(0x171717);
    const lit = new T.MeshBasicMaterial({color:new T.Color(1.55,1.55,1.55)});
    const plate = new T.Group();
    mesh(plate,new RoundedBoxGeometry(2.42,.155,2.42,5,.078),silver);
    mesh(plate,new RoundedBoxGeometry(2.36,.1,2.36,5,.05),top,0,.06);
    mesh(plate,new RoundedBoxGeometry(2.31,.048,2.31,3,.023),lit,0,-.093);
    mesh(plate,new RoundedBoxGeometry(2.37,.095,2.37,4,.045),black,0,-.156);
    const recess = new T.CylinderGeometry(.048,.048,.009,20);
    const pin = new T.CylinderGeometry(.032,.032,.01,20);
    for(const x of [-1,1]) for(const z of [-1,1]){
        mesh(plate,recess,black,x,.11,z);
        mesh(plate,pin,silver,x,.114,z);
    }
    const contact = new T.BoxGeometry(.038,.065,.012);
    for(let i=-6;i<=6;i++) mesh(plate,contact,black,i*.096,.001,1.21);
    const plates=[plate,plate.clone(),plate.clone()];
    mount.add(...plates);
    const emblem = new T.Shape();
    emblem.moveTo(0,.63);
    for(const [x,y] of [[.56,-.56],[.25,-.56],[0,.06],[-.25,-.56],[-.56,-.56],[0,.63]]) emblem.lineTo(x,y);
    const logo = mesh(plates[2],new T.ExtrudeGeometry(emblem,{depth:.012,bevelEnabled:false}),lit,0,.114,0);
    logo.rotation.x=-Math.PI/2;
    logo.rotation.z=-.67;
    return (t:number)=>{
        mount.rotation.set(.47,.67+.24*Math.sin(t*.27),0,"XYZ");
        plates.forEach((p,i)=>{p.position.y=(i-1)*(.86+.085*Math.sin(t*.64))});
    };
}

function satellite(scene:T.Scene) {
    const craft = new T.Group();
    scene.add(craft);
    const white = alloy(0xececec,.42), frame = alloy(0x929292), foil = alloy(0x353535);
    const light = new T.MeshBasicMaterial({color:new T.Color(2,2,2)});
    const bus = new T.CylinderGeometry(.52,.52,1.21,12);
    mesh(craft,bus,frame).rotation.x=Math.PI/2;
    for(const z of [-.61,-.49,.18,.54,.61]) {
        mesh(craft,new T.CylinderGeometry(.545,.545,.055,12),white,0,0,z).rotation.x=Math.PI/2;
    }
    mesh(craft,new T.CylinderGeometry(.165,.29,.45,32),foil,0,0,.83).rotation.x=Math.PI/2;
    const curve = Array.from({length:25},(_,i)=>new T.Vector2(i*.034,.36*(i/24)**2));
    white.side=T.DoubleSide;
    mesh(craft,new T.LatheGeometry(curve,64),white,0,0,.9).rotation.x=Math.PI/2;
    mesh(craft,new T.TorusGeometry(.816,.019,8,80),frame,0,0,1.26);
    for(let i=0;i<3;i++){
        const a=i*Math.PI*2/3;
        const path=new T.LineCurve3(new T.Vector3(.73*Math.cos(a),.73*Math.sin(a),1.2),new T.Vector3(0,0,1.69));
        mesh(craft,new T.TubeGeometry(path,1,.014,6),foil);
    }
    mesh(craft,new T.CylinderGeometry(.088,.063,.17,16),foil,0,0,1.68).rotation.x=Math.PI/2;
    mesh(craft,new T.SphereGeometry(.052,16,12),light,0,0,1.78);
    const panel = new T.Group();
    mesh(panel,new T.BoxGeometry(.83,1.15,.048),white);
    mesh(panel,new T.BoxGeometry(.788,1.1,.056),foil);
    const line=new T.BoxGeometry(.009,1.1,.059);
    const row=new T.BoxGeometry(.79,.009,.059);
    for(let i=-2;i<=2;i++) mesh(panel,line,frame,i*.132);
    for(let i=-3;i<=3;i++) mesh(panel,row,frame,0,i*.137);
    for(const side of [-1,1]){
        mesh(craft,new T.BoxGeometry(.55,.085,.085),white,side*.73);
        for(let i=0;i<3;i++){
            const copy=panel.clone();
            copy.position.x=side*(1.32+i*.86);
            craft.add(copy);
        }
        mesh(craft,new T.CylinderGeometry(.014,.014,.85,8),white,side*.26,.79,-.49);
        mesh(craft,new T.SphereGeometry(.032,12,8),light,side*.26,1.22,-.49);
    }
    return (t:number)=>{
        craft.rotation.set(-.37+.08*Math.sin(t*.35),-.48+.22*Math.sin(t*.28),.38,"ZXY");
    };
}

function horizon(scene:T.Scene) {
    const rock=new T.TextureLoader().load("/regolith.webp");
    rock.wrapS=rock.wrapT=T.RepeatWrapping;
    rock.repeat.set(4,3);
    const stone=new T.MeshStandardMaterial({map:rock,bumpMap:rock,bumpScale:.023,roughness:1});
    const moon=mesh(scene,new T.SphereGeometry(1,192,128),stone);
    moon.rotation.z=1.5;
    const edge = new T.ShaderMaterial({
        uniforms: { radius:{value:1}, aspect:{value:1} },
        transparent:true, depthWrite:false,
        vertexShader:`
            varying vec2 coord;
            void main(){
                coord=position.xy;
                gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
            }`,
        fragmentShader:`
            varying vec2 coord;
            uniform float radius, aspect;
            void main(){
                float d=abs(length(vec2(coord.x*aspect,coord.y-.43+radius))-radius);
                float light=.48*exp(-d*500.)+.12*exp(-d*68.);
                light*=smoothstep(0.,.04,.5-coord.y);
                gl_FragColor=vec4(vec3(1.),light);
            }
        `,
        blending:T.AdditiveBlending
    });
    const halo=mesh(scene,new T.PlaneGeometry(1,1),edge,0,0,2);
    return (t:number,aspect:number)=>{
        // Set the curvature from the visible arc, independently of footer height.
        const sag = Math.max(.045,Math.min(.24,aspect*.105));
        const radius=Math.max(1.05,aspect*aspect/(8*sag)+sag/2);
        halo.scale.x=aspect;
        edge.uniforms.radius.value=radius;
        edge.uniforms.aspect.value=aspect;
        moon.scale.setScalar(radius);
        moon.position.y=.43-radius;
        moon.rotation.y=t*.007/radius;
    };
}

export function mountModel(canvas:HTMLCanvasElement,kind:Model) {
    // The satellite glow follows the alpha silhouette outside the drawing buffer.
    const alpha = kind === "satellite";
    const context=canvas.getContext("webgl2",{antialias:true,alpha});
    if(!context) return;
    const hdr=!alpha && context.getExtension("EXT_color_buffer_float") && innerWidth>800;
    const renderer=new T.WebGLRenderer({canvas,context,alpha,antialias:true,
        outputBufferType:hdr ? T.HalfFloatType : T.UnsignedByteType});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
    renderer.toneMapping=T.ReinhardToneMapping;
    const glow=hdr ? new UnrealBloomPass(new T.Vector2(1,1),.028,.12,1.14) : null;
    if(glow) renderer.setEffects([glow]);
    const scene=new T.Scene();
    const camera=new T.OrthographicCamera(-1,1,1,-1,.1,200);
    camera.position.z=10;
    const key=new T.DirectionalLight(0xffffff,kind==="horizon"? 5:4);
    key.position.set(-3,4,kind==="horizon" ? -2:2);
    const rim=new T.DirectionalLight(0xffffff,kind==="horizon" ? .2:5);
    rim.position.set(3,2,-3);
    scene.add(key,rim,new T.HemisphereLight(0xffffff,0x444444,kind==="horizon" ? .37 : .47));
    const animate=kind==="tunnel" ? tunnel(scene,canvas) : {core,satellite,horizon}[kind](scene);
    let elapsed=0, last=0, aspect=1, visible=false;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    function frame(ms:number){
        if(last) elapsed+=Math.min(.075,(ms-last)/1000);
        last=ms;
        animate(elapsed,aspect);
        renderer.render(scene,camera);
        if(!canvas.dataset.ready) canvas.dataset.ready="true";
    }
    function sync(){
        last=0;
        const active=visible && !document.hidden && !reduced.matches;
        renderer.setAnimationLoop(active ? frame : null);
        if(reduced.matches) delete canvas.dataset.ready;
    }
    const size=new ResizeObserver(()=>{
        const {clientWidth:w,clientHeight:h}=canvas;
        if(!w||!h) return;
        aspect=w/h;
        const half=kind==="tunnel"?1.32:kind==="core"?2.19:kind==="satellite"?2.55:.5;
        camera.left=-half*aspect; camera.right=half*aspect;
        camera.top=half; camera.bottom=-half;
        camera.updateProjectionMatrix();
        renderer.setSize(w,h,false);
    });
    const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    size.observe(canvas);
    view.observe(canvas);
    document.addEventListener("visibilitychange",sync);
    reduced.addEventListener("change",sync);
    return ()=>{
        renderer.setAnimationLoop(null);
        size.disconnect();
        view.disconnect();
        document.removeEventListener("visibilitychange",sync);
        reduced.removeEventListener("change",sync);
        const resources=new Set<{dispose():void}>();
        scene.traverse(obj=>{
            if(obj instanceof T.Mesh){
                resources.add(obj.geometry);
                resources.add(obj.material);
                if(obj.material.map) resources.add(obj.material.map);
            }
        });
        resources.forEach(r=>r.dispose());
        glow?.dispose();
        renderer.dispose();
    };
}
