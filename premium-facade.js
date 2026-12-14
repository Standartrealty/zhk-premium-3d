import {elevationSpec} from './premium-elevation-spec.js?v=tz-20261203';
export {elevationSpec} from './premium-elevation-spec.js?v=tz-20261203';
import {footprint,courtBoundary,wingVolumes,facadeProjection} from './premium-geometry.js?v=tz-20261203';
export {footprint,courtBoundary,geometryDimensions} from './premium-geometry.js?v=tz-20261203';
import {buildRoof} from './premium-roof.js?v=tz-20261203';
export {roofSchedule} from './premium-roof.js?v=tz-20261203';
// Storeys are numbered as they appear on the finished building.
export const COMMERCIAL_LEVEL = 1;
export const podiumHeight = 7.5;
// Ten full-size residential window rows, counted on enlarged street/court reference crops.
// The horizontal slit windows are in the separate upper parapet/attic band.
export const RESIDENTIAL_ROWS=elevationSpec.residentialRows;
export const TOP_STOREY=RESIDENTIAL_ROWS+2;
export const roofLevel = podiumHeight + RESIDENTIAL_ROWS * 3.1;

const groundHeight = 4.15;
const residentialHeight = 3.1;
const streetLength = 112;
const streetBays = 18;
const entranceBays = [1, 4, 7, 10, 13, 16];
export const streetEntrances = entranceBays.map(bay => (bay + .5) * streetLength / streetBays - streetLength / 2);

// The short return is about 0.237 of the frontage in the whole-floor plan,
// rather than the previous 0.321. Roof, cores and facades use this same perimeter.
// W = paired full-height glazing, N = narrow individual openings, L = recessed open loggia.
const streetPattern = ['W','N','W','N','W','N','W','N','W','N','W','N','W','N','W','N','W','N'];
const edges = [
 {from:[-56,-25],to:[56,-25],normal:[0,-1],bays:18,use:'street',pattern:streetPattern,red:[6,6,7,7,6,6,6,6,5,5,6,6,7,7,6,6,6,6]},
 {from:[56,-25],to:[56,1.5],normal:[1,0],bays:6,use:'streetEnd',pattern:['N','W','N','W','N','W'],red:[6,6,6,6,6,6]},
 {from:[56,1.5],to:[38.5,1.5],normal:[0,1],bays:2,use:'blindEnd',pattern:['B','B'],red:[6,6]},
 {from:[38.5,1.5],to:[38.5,-7.7],normal:[-1,0],bays:3,use:'court',pattern:['N','W','L'],red:[6,6,6],entries:[1]},
 {from:[38.5,-7.7],to:[-38,-7.7],normal:[0,1],bays:12,use:'court',pattern:['N','W','L','W','N','W','L','W','N','W','L','W'],red:[8,8,8,8,7,7,7,6,6,6,6,6],entries:[2,6,10]},
 {from:[-38,-7.7],to:[-38,41],normal:[1,0],bays:8,use:'court',pattern:['W','N','W','L','W','N','W','L'],red:[6,6,6,6,6,6,6,6],entries:[4]},
 {from:[-38,41],to:[-56,41],normal:[0,1],bays:2,use:'blindEnd',pattern:['B','B'],red:[6,6]},
 {from:[-56,41],to:[-56,-25],normal:[-1,0],bays:10,use:'streetEnd',pattern:['N','W','N','W','N','W','N','W','N','W'],red:[6,6,6,6,7,7,6,6,6,6]},
];
// The long exterior elevation has an explicit per-group/per-axis schedule.
// The eighteen approved podium bays stay independent of these fifteen upper groups.
edges[0].pattern=elevationSpec.modules.map(m=>m.kind);
edges[0].columnCounts=elevationSpec.modules.map(m=>m.columns);
edges[0].panelBreaks=elevationSpec.modules.map(m=>m.breaks);
edges[0].colourTrace=elevationSpec.modules.map(m=>({from:m.from,to:m.to,redRows:m.redRows,whiteRows:m.whiteRows}));
edges[0].residentialBreaks=[0,...elevationSpec.modules.map(m=>m.to)];
// The return and the two unperforated ends carry the lower terracotta band.
edges[1].colourTrace=[{to:1,redRows:3}];
edges[2].colourTrace=[{to:1,redRows:3}];
edges[6].colourTrace=[{to:1,redRows:3}];
// Other elevations retain their separate visible trace, never a copy of the street.
for(const edge of edges){
 if(!edge.colourTrace)edge.colourTrace=edge.red.map((floor,i)=>({to:(i+1)/edge.bays,redRows:floor-2}));
 edge.colourTrace=edge.colourTrace.map((zone,i,list)=>({
    ...zone,from:i?list[i-1].to:0,
    // Values apply to the white projecting surrounds, not to the neighbouring sand piers.
    whiteRows:zone.whiteRows??(edge.use==='court'?RESIDENTIAL_ROWS-zone.redRows:1),
 }));
}
export const facadeSchedule = edges.map(e=>({from:e.from,to:e.to,type:e.use,modules:e.pattern,columnCounts:e.columnCounts,panelBreaks:e.panelBreaks,residentialRows:RESIDENTIAL_ROWS,residentialBreaks:e.residentialBreaks,colourTrace:e.colourTrace}));

// The roof deck follows the facade projections themselves, not three rectangle slabs.
function roofRuns(edge){
 const l=Math.hypot(edge.to[0]-edge.from[0],edge.to[1]-edge.from[1]);
 return edge.pattern.map((kind,i)=>({
  start:(edge.residentialBreaks?.[i]??i/edge.bays)*l,
  end:(edge.residentialBreaks?.[i+1]??(i+1)/edge.bays)*l,
  face:facadeProjection(kind,edge.use),
 }));
}
export const roofOutline=[];
const pushRoof=p=>{const prev=roofOutline.at(-1);if(!prev||Math.hypot(prev[0]-p[0],prev[1]-p[1])>.0001)roofOutline.push(p);};
for(let i=0;i<edges.length;i++){
 const edge=edges[i],prev=edges[(i+edges.length-1)%edges.length],next=edges[(i+1)%edges.length];
 const runs=roofRuns(edge),pr=roofRuns(prev).at(-1),nr=roofRuns(next)[0];
 const length=Math.hypot(edge.to[0]-edge.from[0],edge.to[1]-edge.from[1]);
 const ux=(edge.to[0]-edge.from[0])/length,uz=(edge.to[1]-edge.from[1])/length;
 const p=(u,face)=>[edge.from[0]+ux*u+edge.normal[0]*face,edge.from[1]+uz*u+edge.normal[1]*face];
 pushRoof([edge.from[0]+prev.normal[0]*pr.face+edge.normal[0]*runs[0].face,edge.from[1]+prev.normal[1]*pr.face+edge.normal[1]*runs[0].face]);
 for(let j=1;j<runs.length;j++){pushRoof(p(runs[j].start,runs[j-1].face));pushRoof(p(runs[j].start,runs[j].face));}
 const last=runs.at(-1);
 pushRoof([edge.to[0]+edge.normal[0]*last.face+next.normal[0]*nr.face,edge.to[1]+edge.normal[1]*last.face+next.normal[1]*nr.face]);
}
if(Math.hypot(roofOutline[0][0]-roofOutline.at(-1)[0],roofOutline[0][1]-roofOutline.at(-1)[1])<.0001)roofOutline.pop();

export const courtEntrances = edges.filter(edge=>edge.entries).flatMap(edge=>
    edge.entries.map(bay=>{
        const f=(bay+.265)/edge.bays;
        return {
            center:edge.from.map((value,i)=>value+(edge.to[i]-value)*f),
            normal:edge.normal,
        };
    })
);

export function buildFacade(box, m, lobbyThreshold = 1.016) {
    const {brick, sand, pale, granite, graphite, frame, glass, shopGlass, windowMats, courtGlass, interior, drapery} = m;
    // Opaque building cores stay unchanged; the roof is an independent explicit schedule.
    for(const [x,z,width,depth] of wingVolumes){
        box(interior,x,roofLevel/2,z,width-.90,roofLevel,depth-.90);
    }
    buildRoof(box,{sand,graphite,roofing:m.roofing,frame,roofPolygon:m.roofPolygon},roofLevel,roofOutline);
    // Shared core where the two wings meet.
    for(const [x,w] of [[-47,17.1],[47.25,16.6]])box(interior,x,roofLevel/2,-7.7,w,roofLevel,.98);

    for (const edge of edges) {
        const length = Math.hypot(edge.to[0] - edge.from[0], edge.to[1] - edge.from[1]);
        const ux = (edge.to[0] - edge.from[0]) / length;
        const uz = (edge.to[1] - edge.from[1]) / length;
        const [nx, nz] = edge.normal;
        const turn = -Math.atan2(uz, ux);
        let currentTower=false;
        function zoneHeight(zone){return podiumHeight+zone.redRows*residentialHeight;}
        function shadeAt(zone,y){
            if(y<zoneHeight(zone)-.001)return brick;
            // Per-zone row counts: high street red blocks have FOUR white rows above SIX red rows;
            // low red groups have FIVE/SIX sand rows and ONE white crown row.
            const paleBottom=roofLevel-zone.whiteRows*residentialHeight;
            return currentTower&&y>=paleBottom-.001?pale:sand;
        }
        function part(mat, u, y, offset, width, height, depth) {
            box(mat, edge.from[0] + ux * u + nx * offset, y,
                edge.from[1] + uz * u + nz * offset, width, height, depth, turn);
        }
        function facing(mat, left, right, bottom, top, face) {
            if (right - left <= .005 || top - bottom <= .005) return;
            if (left === 0 && edge.from[0] !== -38) left -= Math.max(0, face);
            const rear = -.51;
            const masonry=[brick,sand,pale].includes(mat);
            if(masonry && bottom>=podiumHeight-.001 && top<=roofLevel+.001){
                // Split masonry rectangles at the traced vertical breaks and at the
                // actual storey boundary. Glazing, reveals and lower shops stay intact.
                for(const zone of edge.colourTrace){
                    const a=Math.max(left,zone.from*length),b=Math.min(right,zone.to*length);
                    if(b-a<.004)continue;
                    const cuts=[bottom,zoneHeight(zone),roofLevel-zone.whiteRows*residentialHeight,top]
                        .filter(y=>y>=bottom-.001&&y<=top+.001).sort((a,b)=>a-b);
                    for(let i=1;i<cuts.length;i++){
                        const y0=cuts[i-1],y1=cuts[i];if(y1-y0<.004)continue;
                        part(shadeAt(zone,(y0+y1)/2),(a+b)/2,(y0+y1)/2,(face+rear)/2,b-a,y1-y0,face-rear);
                    }
                }
            }else part(mat,(left+right)/2,(bottom+top)/2,(face+rear)/2,right-left,top-bottom,face-rear);
        }
        function facingAround(mat, left, right, sill, head, bottom, top, openings, face) {
            // Four real brick surfaces around each opening; no overlay onto a solid wall.
            facing(mat, left, right, bottom, sill, face);
            facing(mat, left, right, head, top, face);
            let previous = left;
            for (const {u, width} of openings) {
                facing(mat, previous, u - width / 2, sill, head, face);
                previous = u + width / 2;
            }
            facing(mat, previous, right, sill, head, face);
        }

        function housingWindow(u, width, sill, head, face, style, divisions = 2) {
            const glazing = face - (face > .6 ? .286 : .208);
            const windows = edge.use==='court' ? courtGlass : windowMats;
            const pane = windows[style % windows.length];
            const h = head - sill;
            const y = (sill + head) / 2;
            const back = Math.max(-.396,glazing-.42);
            part(interior, u, y, back, width - .018, h - .022, .040);
            if (style % 7<3) {
                const side=style % 2 ? 1 : -1;
                const reach=width*(style%3===0 ? .56 : .28);
                const material=drapery[style%drapery.length];
                for(let fold=0;fold<7;fold++){
                    const t=(fold+.5)/7;
                    const off=side*(width/2-.061-t*reach);
                    part(material,u+off,y,glazing-.115+Math.sin(fold*2.33)*.024,
                        reach/7+.004,h-.107,.030);
                }
            }
            part(pane, u, y, glazing - .025, width - .101, h - .115, .025);
            for (const side of [-1, 1]) {
                part(frame, u + side * (width / 2 - .042), y, glazing, .064, h - .025, .081);
                part(frame, u, y + side * (h / 2 - .035), glazing, width - .044, .062, .081);
            }
            for (let i = 1; i < divisions; i++) {
                part(frame, u - width / 2 + width * i / divisions, y, glazing + .009, .051, h - .085, .059);
            }
            part(frame, u, sill + h * .29, glazing + .01, width - .081, .052, .056);
            part(graphite, u, sill + .013, face - .072, width + .040, .056, .305);
        }

        function shopWindow(u, width, sill, head, face, lobby) {
            const y = (sill + head) / 2;
            const h = head - sill;
            const glazing = face - .16;
            part(interior, u, y, -.401, width, h, .06);
            part(lobby ? glass : shopGlass, u, y, glazing - .021, width - .10, h - .11, .028);
            for (const side of [-1, 1]) {
                part(frame, u + side * (width / 2 - .041), y, glazing, .075, h, .082);
                part(frame, u, y + side * (h / 2 - .036), glazing, width - .063, .071, .082);
            }
            for (let i = 1; i < 5; i++) {
                part(frame, u + width * (i / 5 - .5), y, glazing, .064, h - .125, .084);
            }
            part(frame, u, head - .49, glazing + .007, width - .10, .061, .08);
            if (lobby) {
                const doorHeight = h - .51;
                for (const side of [-1, 1]) {
                    part(frame, u + side * .72, sill + doorHeight / 2, glazing + .024, .084, doorHeight, .076);
                    part(graphite, u + side * .24, sill + 1.04, glazing + .091, .037, .42, .059);
                }
                part(frame, u, sill + doorHeight / 2, glazing + .025, .042, doorHeight, .076);
            }
        }

        function railing(u, left, right, y, face) {
            const width = right - left;
            for (const dy of [.11, 1.07]) part(graphite, u, y + dy, face, width, .048, .055);
            const bars = Math.ceil(width / .152);
            for (let i = 0; i <= bars; i++) {
                part(graphite, left + width * i / bars, y + .57, face, i % 6 ? .022 : .036, .99, .039);
            }
        }

        // A stepped colour boundary has a real dark vertical return at its junction,
        // bridging the two facade depths instead of leaving disconnected horizontal ledges.
        for(let i=1;i<edge.colourTrace.length;i++){
            const previous=edge.colourTrace[i-1],next=edge.colourTrace[i];
            const y0=zoneHeight(previous),y1=zoneHeight(next);
            if(Math.abs(y1-y0)<.01)continue;
            const leftFace=facadeProjection(edge.pattern[i-1],edge.use);
            const rightFace=facadeProjection(edge.pattern[i],edge.use);
            part(graphite,next.from*length,(y0+y1)/2,(leftFace+rightFace)/2+.10,
                .12,Math.abs(y1-y0),Math.abs(rightFace-leftFace)+.56);
        }
        const baseBayWidth = length / edge.bays;
        for (let bay = 0; bay < edge.bays; bay++) {
            let bayWidth=baseBayWidth;
            let start=bay*baseBayWidth;
            let end=start+baseBayWidth;
            let u=(start+end)/2;
            const court = edge.use === 'court';
            const endWall = edge.use === 'blindEnd';
            const lobby = edge.use === 'street' && entranceBays.includes(bay);
            const kind = edge.pattern[bay];
            const loggia = kind === 'L';
            const tower = kind === 'W';
            currentTower=tower;
            const face = facadeProjection(kind,edge.use);
            // Preserve the previously approved lower-storey openings.
            const originalTower = bay%4<2 || bay===edge.bays-1;
            const width = (originalTower ? .336 : .302) * bayWidth;
            let pair = [
                {u: u - bayWidth * .235, width},
                {u: u + bayWidth * .235, width},
            ];

            for (let floor = 1; floor <= TOP_STOREY; floor++) {
                if(floor>=3 && bay>=edge.pattern.length)break;
                const bottom = floor === 1 ? 0 : floor === 2 ? groundHeight : podiumHeight + (floor - 3) * residentialHeight;
                const top = floor === 1 ? groundHeight : floor === 2 ? podiumHeight : bottom + residentialHeight;

                // One street-facing storefront level. Level two uses smaller residential openings and masonry.
                if (floor === COMMERCIAL_LEVEL) {
                    const street = edge.use === 'street' || edge.use === 'streetEnd';
                    const baseFace = .49;
                    if (street) {
                        const sill = lobby ? lobbyThreshold : .43;
                        const head = 3.62;
                        const opening = {u, width: bayWidth * (lobby ? .82 : .86)};
                        facingAround(granite, start, end, sill, head, bottom, top, [opening], baseFace);
                        shopWindow(u, opening.width, sill, head, baseFace, lobby);
                    } else {
                        const sill = .56;
                        const head = 2.88;
                        if (endWall) facing(granite, start, end, bottom, top, baseFace);
                        else {
                            if (court && edge.entries.includes(bay)) {
                                const threshold=.15;
                                facingAround(granite,start,end,threshold,head,bottom,top,pair,baseFace);
                                const [door,window]=pair;
                                facing(granite,window.u-window.width/2,window.u+window.width/2,
                                    threshold,sill,baseFace);
                                housingWindow(window.u,window.width,sill,head,baseFace,bay+2);
                                const clear=door.width-.08;
                                const y=(head+threshold)/2;
                                part(interior,door.u,y,-.184,clear,head-threshold,.059);
                                part(courtGlass[2],door.u,y,.285,clear-.12,head-threshold-.15,.025);
                                for(const side of [-1,1]){
                                    part(frame,door.u+side*clear/2,y,.321,.077,head-threshold,.088);
                                    part(frame,door.u,y+side*(head-threshold)/2,.321,clear,.067,.088);
                                }
                                part(frame,door.u,y,.337,.064,head-threshold-.065,.077);
                                part(graphite,door.u-.156,threshold+1.03,.407,.045,.38,.045);
                            } else {
                                facingAround(granite,start,end,sill,head,bottom,top,pair,baseFace);
                                for (const p of pair) housingWindow(p.u,p.width,sill,head,baseFace,bay+2);
                            }
                        }
                    }
                    part(graphite, u, groundHeight - .035, baseFace + .036, bayWidth, .09, .20);
                    continue;
                }
                if (floor === 2) {
                    const secondFace = .37;
                    const sill = bottom + .69;
                    const head = top - .36;
                    if (endWall) facing(granite, start, end, bottom, top, secondFace);
                    else {
                        facingAround(granite, start, end, sill, head, bottom, top, pair, secondFace);
                        for (const p of pair) housingWindow(p.u, p.width, sill, head, secondFace, bay + 3);
                    }
                    part(graphite, u, top - .088, .526, bayWidth + .002, .158, .625);
                    part(granite, u, top + .004, .544, bayWidth + .004, .061, .63);
                    continue;
                }

                if(floor===3 && edge.residentialBreaks){
                    start=edge.residentialBreaks[bay]*length;
                    end=edge.residentialBreaks[bay+1]*length;
                    bayWidth=end-start;u=(start+end)/2;
                }
                const cols=edge.columnCounts?.[bay]??2;
                const residentialWidth=edge.columnCounts ? bayWidth*(tower?.78:.44)/cols : bayWidth*(tower?.386:.185);
                pair=edge.columnCounts ? Array.from({length:cols},(_,i)=>({u:start+(i+.5)*bayWidth/cols,width:residentialWidth})) : [{u:u-bayWidth*.235,width:residentialWidth},{u:u+bayWidth*.235,width:residentialWidth}];
                const row=floor-2;
                const panelBreaks=edge.panelBreaks?.[bay]??[];
                // Each rectangle is coloured by the explicit row schedule in facing().
                const masonry = sand;
                if (endWall) {
                    facing(masonry, start, end, bottom, top, face);
                } else if (loggia) {
                    const opening = {u, width: bayWidth * .74};
                    const deck = bottom + .13;
                    facingAround(masonry, start, end, deck, top - .16, bottom, top, [opening], .46);
                    // The slab ties into the neighbouring brick returns. A second plane carries the apartment glazing.
                    part(granite, u, bottom + .063, .56, opening.width + .014, .144, 1.56);
                    const w = opening.width * .55;
                    const rear = [{u: u - (opening.width - w) * .12, width: w},
                        {u: u + opening.width * .36, width: opening.width * .21}];
                    facingAround(masonry,u-opening.width/2,u+opening.width/2,
                        deck+.115,top-.31,deck,top-.16,rear,-.12);
                    rear.forEach((p,index) => housingWindow(p.u,p.width,deck+.115,top-.31,-.12,
                        bay+floor+index*2,index===0 ? 3 : 1));
                    railing(u, u - opening.width / 2 + .028, u + opening.width / 2 - .028, deck, 1.273);
                } else {
                    const sill = bottom + (tower ? .20 : .39);
                    const head = top - (tower ? .18 : .28);
                    facingAround(masonry, start, end, sill, head, bottom, top, pair, face);
                    for (const [i, p] of pair.entries()) {
                        housingWindow(p.u, p.width, sill, head, face, floor * 5 + bay + i, tower ? 3 : 2);
                        if(tower){
                            if(!panelBreaks.includes(row-1))facing(graphite,p.u-p.width/2,p.u+p.width/2,bottom,sill,face-.18);
                            if(!panelBreaks.includes(row))facing(graphite,p.u-p.width/2,p.u+p.width/2,head,top,face-.18);
                            for(const side of [-1,1])part(graphite,p.u+side*(p.width/2+.033),(bottom+top)/2,face-.16,.075,top-bottom,.09);
                        }
                    }
                }

                if(kind==='N' && edge.use!=='street' && floor<TOP_STOREY){
                    // Dark ventilated condenser baskets, confined to the solid central pier.
                    part(graphite,u,bottom+.57,face+.25,.60,.48,.46);
                    for(let row=0;row<5;row++)part(frame,u,bottom+.39+row*.085,face+.49,.55,.025,.025);
                }
                for(const zone of edge.colourTrace){
                    if(floor!==zone.redRows+2)continue;
                    const a=Math.max(start,zone.from*length),b=Math.min(end,zone.to*length);
                    if(b-a>.004)part(graphite,(a+b)/2,top+.035,face+.10,b-a,.14,.56);
                }
                // The cap ledge stays under the final full window row even where
                // its white side surrounds continue further down the elevation.
                if(tower && floor===TOP_STOREY-1)part(graphite,u,top+.035,face+.10,bayWidth+.13,.14,.56);
                if (floor === TOP_STOREY) {
                    const parapet = tower ? 1.39 : .93;
                    const crown=tower?pale:sand;
                    if(endWall)facing(crown,start,end,top,top+parapet,face);
                    else {
                        const slots=pair.map(p=>({u:p.u,width:p.width*.67}));
                        facingAround(crown,start,end,top+.42,top+.75,top,top+parapet,slots,face);
                        for(const p of slots) housingWindow(p.u,p.width,top+.42,top+.75,face,bay,1);
                    }
                    part(graphite,u,top-.02,face-.25,bayWidth+.04,.18,2.1);
                    part(graphite, u, top + parapet + .039, face - .116, bayWidth + .006, .081, .344);
                    if(tower){
                        // Return the parapet and coping into the roof at both sides of
                        // each projecting crown, instead of leaving a floating front strip.
                        for(const sideU of [start+.12,end-.12]){
                            const rear=-.35,depth=face-rear;
                            part(crown,sideU,top+parapet/2,(face+rear)/2,.24,parapet,depth);
                            part(graphite,sideU,top+parapet+.039,(face+rear)/2,.34,.081,depth+.12);
                        }
                    }
                }
            }
        }
    }
}
