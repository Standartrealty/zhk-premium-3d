// Roof objects traced as groups from the aerial booklet render 12.12.11.
// Coordinates and heights are visual estimates; the image does not identify their engineering use.
export const roofSchedule = {
    large: [
        {id:'main-west',x:-43,z:-17,w:5.8,d:5.4,h:3.0,returnSide:-1},
        {id:'main-2',x:-20,z:-17,w:5.3,d:5.0,h:2.65,returnSide:1},
        {id:'main-3',x:4,z:-17,w:5.5,d:5.1,h:2.85,returnSide:-1},
        {id:'main-4',x:28,z:-17,w:5.2,d:5.0,h:2.55,returnSide:1},
        {id:'main-east',x:49,z:-17,w:5.5,d:5.2,h:2.9,returnSide:-1},
        {id:'return-middle',x:-48,z:5,w:5.4,d:5.8,h:2.85,returnSide:1,door:true},
        {id:'return-end',x:-48,z:27,w:5.8,d:5.6,h:3.15,returnSide:-1,door:true},
    ],
    low: [
        [-52,-20,1.8,.65,.65],[-34,-20.3,1.8,.75,.50],[-27,-13.7,1.7,.65,.50],
        [-12,-20.3,2.0,.70,.65],[-7,-13.7,1.9,.65,.45],[12,-20.2,1.8,.70,.65],
        [17,-13.7,1.8,.65,.45],[36,-20.2,2,.70,.65],[41,-13.7,1.7,.65,.45],
        [52,-12.1,.65,1.8,.55],[45,-4.5,.70,1.9,.55],[51,5.1,.70,1.7,.45],
        [-44,-3,.70,2.3,.55],[-51.5,12,.70,2.3,.55],[-44,16,.70,2.2,.55],
        [-51.5,20,.70,2.1,.50],[-44,34,.70,2.3,.55],[-51.5,36,.70,1.7,.45],
    ],
};

// Move the existing roof fittings with their supporting wing, preserving their grouping.
for(const f of roofSchedule.large){
 if(f.id.startsWith('main'))f.z+=.65;
 else {f.x+=1;f.z=-7.7+(f.z+9)*.974;}
}
for(const f of roofSchedule.low){
 if(f[1]<-9)f[1]+=.65;
 else if(f[0]<-38){f[0]+=1;f[1]=-7.7+(f[1]+9)*.974;}
 else if(f[1]>1)f[1]=-.5;
}

export function buildRoof(box,m,level,outline){
    const {sand,graphite,roofing,frame}=m;
    const surface=level+.23;
    m.roofPolygon(graphite,outline,level,.19);
    m.roofPolygon(roofing,outline,level+.19,.04);
    // Continuous low inner parapet. Existing stepped facade crowns remain outside it.
    for(let i=0;i<outline.length;i++){
        const a=outline[i],b=outline[(i+1)%outline.length];
        const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
        if(len<.40)continue;
        const ux=(b[0]-a[0])/len,uz=(b[1]-a[1])/len;
        const nx=-uz,nz=ux,angle=-Math.atan2(uz,ux);
        const x=(a[0]+b[0])/2+nx*.24,z=(a[1]+b[1])/2+nz*.24;
        box(sand,x,surface+.32,z,len-.12,.64,.31,angle);
        box(graphite,x,surface+.655,z,len-.06,.07,.39,angle);
    }
    for(const f of roofSchedule.large){
        const y=surface+f.h;
        box(sand,f.x,surface+f.h/2,f.z,f.w,f.h,f.d);
        // A short projecting masonry return makes the shaft head an articulated volume.
        const rx=f.x+f.returnSide*(f.w/2-.45),rz=f.z+f.d/2+.38;
        box(sand,rx,surface+f.h/2,rz,.9,f.h,1.12);
        box(roofing,f.x,y+.035,f.z,f.w-.32,.07,f.d-.32);
        // Raised perimeter with individual dark coping strips; the top is visibly recessed.
        for(const side of [-1,1]){
            box(sand,f.x+side*(f.w/2-.135),y+.24,f.z,.27,.48,f.d);
            box(graphite,f.x+side*(f.w/2-.135),y+.505,f.z,.37,.075,f.d+.14);
            box(sand,f.x,y+.24,f.z+side*(f.d/2-.135),f.w-.52,.48,.27);
            box(graphite,f.x,y+.505,f.z+side*(f.d/2-.135),f.w-.52,.075,.37);
        }
        box(graphite,rx,y+.065,rz,1.03,.13,1.18);
        if(f.door){
            // Only the two nearest visible service heads receive a door in this reconstruction.
            const z=f.z+f.d/2+.026;
            box(graphite,f.x+.35,surface+1.03,z,1.02,2.06,.055);
            for(const side of [-1,1])box(frame,f.x+.35+side*.54,surface+1.05,z+.038,.07,2.16,.06);
            box(frame,f.x+.35,surface+2.12,z+.038,1.14,.07,.06);
            box(frame,f.x+.68,surface+1.03,z+.082,.035,.23,.06);
        }
    }
    for(const [x,z,w,d,h] of roofSchedule.low){
        box(sand,x,surface+h/2,z,w,h,d);
        box(roofing,x,surface+h+.022,z,w+.035,.045,d+.035);
        box(graphite,x,surface+.035,z,w+.10,.07,d+.10);
    }
}
