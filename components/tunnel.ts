import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import * as T from "three";

// The endpoints stay fixed while the middle of the route changes.
export function tunnel(scene: T.Scene, canvas: HTMLCanvasElement) {
    const group = new T.Group();
    scene.add(group);
    const metal = new T.MeshStandardMaterial({color:0xbdbdbd, roughness:.25, metalness:.65});
    const graphite = new T.MeshStandardMaterial({color:0x282828,roughness:.46,metalness:.4});
    const white = new T.MeshBasicMaterial({color:new T.Color(2.5,2.5,2.5)});
    const silver = new T.MeshBasicMaterial({color:0xbfbfbf});
    function ring(parent:T.Group,r:number,wire:number,mat:T.Material,x=0) {
        const hoop = new T.Mesh(new T.TorusGeometry(r,wire,8,96),mat);
        hoop.rotation.y=Math.PI/2;
        hoop.position.x=x;
        parent.add(hoop);
        return hoop;
    }
    const relay = new T.Group();
    group.add(relay);
    const hub=new T.Mesh(new T.SphereGeometry(.66,64,48),graphite);
    relay.add(hub);
    const logo=new T.Shape();
    logo.moveTo(0,.27);
    for(const [x,y] of [[.23,-.22],[.1,-.22],[0,.04],[-.1,-.22],[-.23,-.22],[0,.27]]) logo.lineTo(x,y);
    const mark=new T.Mesh(new T.ShapeGeometry(logo),white);
    mark.position.z=.67;
    relay.add(mark);
    const gates=new T.Group();
    relay.add(gates);
    for(const sign of [-1,1]){
        ring(gates,.805,.023,metal,sign*.59);
        ring(gates,.805,.009,silver,sign*.68);
        ring(gates,.687,.032,metal,sign*1.04);
        ring(gates,.642,.012,white,sign*1.04);
        ring(gates,.55,.007,silver,sign*1.43);
    }
    const ends = [-3.61,3.61].map((x,i)=>{
        const node=new T.Group();
        node.position.x=x;
        if(i){
            node.add(new T.Mesh(new T.SphereGeometry(.26,48,32),graphite));
            ring(node,.275,.012,white).rotation.y=0;
            for(let j=0;j<4;j++) ring(node,.272,.007,silver).rotation.y=j*Math.PI/4;
            for(let j=-1;j<=1;j++){
                const line=ring(node,Math.sqrt(.272**2-(j*.14)**2),.006,silver);
                line.rotation.set(Math.PI/2,0,0);
                line.position.y=j*.14;
            }
        } else {
            const screen=new T.Mesh(new RoundedBoxGeometry(.71,.48,.055,4,.027),metal);
            const glass=new T.Mesh(new RoundedBoxGeometry(.655,.426,.018,3,.009),graphite);
            glass.position.z=.028;
            const base=new T.Mesh(new RoundedBoxGeometry(.765,.052,.45,4,.025),metal);
            base.position.set(0,-.26,.19);
            const edge=new T.Mesh(new T.BoxGeometry(.61,.009,.01),white);
            edge.position.set(0,-.236,.388);
            node.add(screen,glass,base,edge);
            node.rotation.set(.24,.43,0);
        }
        group.add(node);
        return node;
    });

    const strands=new T.Group();
    group.add(strands);
    const segments=128;
    const points:number[]=[];
    for(let i=0;i<20;i++){
        const phase=i*Math.PI*2/20;
        for(let j=0;j<segments;j++){
            for(const step of [j,j+1]){
                const u=step/segments;
                const r=Math.sin(u*Math.PI)*(.25+.16*Math.cos(phase*5));
                const angle=phase+u*5;
                points.push((u-.5)*7.22, r*Math.cos(angle),r*Math.sin(angle));
            }
        }
    }
    const fibers=new T.BufferGeometry();
    fibers.setAttribute("position",new T.Float32BufferAttribute(points,3));
    const thread=new T.LineBasicMaterial({color:0xe8e8e8,transparent:true,opacity:.23,blending:T.AdditiveBlending,depthWrite:false});
    strands.add(new T.LineSegments(fibers,thread));
    const line=new T.Mesh(new T.CylinderGeometry(.009,.009,7.22,8),silver);
    line.rotation.z=Math.PI/2;
    group.add(line);
    const packet=new T.SphereGeometry(.032,10,8);
    const signals=Array.from({length:18},()=>{
        const pulse=new T.Mesh(packet,white);
        group.add(pulse);
        return pulse;
    });
    let seed=730;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    const stars=new T.BufferGeometry();
    stars.setAttribute("position",new T.Float32BufferAttribute(Array.from({length:520},()=>[
        rand()*10-5,rand()*2.6-1.3,-1-rand()*3
    ]).flat(),3));
    group.add(new T.Points(stars,new T.PointsMaterial({color:0x616161,size:1.15,sizeAttenuation:false})));
    const rock=new T.TextureLoader().load("/regolith.webp");
    const stone=new T.MeshStandardMaterial({map:rock,bumpMap:rock,bumpScale:.025,color:0x909090,roughness:1});
    const geo=new T.IcosahedronGeometry(1,4);
    const v=geo.attributes.position;
    for(let i=0;i<v.count;i++){
        const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
        const r=.93+.15*Math.sin(x*5+y*3)*Math.cos(z*6)+.06*Math.sin(x*14+z*13);
        v.setXYZ(i,x*r,y*r,z*r);
    }
    geo.computeVertexNormals();
    const debris=[[-2.65,.78,.145],[2.46,-.68,.112],[3.07,.6,.057],[-2.22,.64,.046],[-3.04,-.58,.054]].map(([x,y,r])=>{
        const body=new T.Mesh(geo,stone);
        body.position.set(x,y,-1.8);
        body.scale.set(r,r*.8,r);
        group.add(body);
        return body;
    });
    const section=canvas.closest("section")!;
    let last=0;
    let mix=section.dataset.vpn==="true"?1:0;
    return (t:number)=>{
        const enabled=section.dataset.vpn==="true";
        mix=T.MathUtils.damp(mix,enabled?1:0,9,t-last);
        last=t;
        relay.visible=mix>.005;
        relay.scale.setScalar(Math.max(.001,mix));
        gates.rotation.set(t*.09,.38+.08*Math.sin(t*.38),.06*Math.sin(t*.24),"YXZ");
        strands.scale.set(1,mix,mix);
        strands.rotation.x=t*.31;
        thread.opacity=.23*mix;
        ends[0].rotation.y=.43+.075*Math.sin(t*.3);
        ends[1].rotation.set(.1,.45*Math.sin(t*.3),-.22);
        signals.forEach((obj,i)=>{
            const u=(t*.24+(i*.618)%1)%1;
            const a=i*2.35+u*5+t*.31;
            const radius=Math.sin(u*Math.PI)*(.12+.26*(i%4)/3)*mix;
            obj.position.set((u-.5)*7.22,radius*Math.cos(a),radius*Math.sin(a));
            obj.visible=enabled||i%4===0;
        });
        debris.forEach((obj,i)=>{obj.rotation.set(i+t*.048,t*.085-i,i)});
    };
}

