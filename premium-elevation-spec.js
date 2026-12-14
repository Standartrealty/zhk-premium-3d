// Elevation reconstruction, 2026-12-03. Row R1 starts above the two dark podium levels.
// Broad group counts are observed from 12.21.07; joins and metric widths are inferred.
export const elevationSpec={
 version:'premium-elevation-20261203',residentialRows:10,podiumLevels:2,
 orientation:'Exterior long elevation, left to right as in 12.21.07',
 modules:[
  {id:'S01',kind:'W',columns:3,weight:3.3,redRows:3,whiteRows:1,breaks:[3,6,9],evidence:'observed'},
  {id:'S02',kind:'N',columns:1,weight:1.35,redRows:4,whiteRows:0,breaks:[],evidence:'join-inferred'},
  {id:'S03',kind:'W',columns:2,weight:2.4,redRows:4,whiteRows:1,breaks:[2,4,7,9],evidence:'observed'},
  {id:'S04',kind:'N',columns:1,weight:1.15,redRows:4,whiteRows:0,breaks:[],evidence:'join-inferred'},
  {id:'S05',kind:'W',columns:2,weight:2.4,redRows:4,whiteRows:1,breaks:[2,4,7,9],evidence:'observed'},
  {id:'S06',kind:'N',columns:1,weight:1.15,redRows:6,whiteRows:0,breaks:[],evidence:'join-inferred'},
  {id:'S07',kind:'W',columns:2,weight:2.4,redRows:6,whiteRows:4,breaks:[3,6,9],evidence:'observed'},
  {id:'S08',kind:'N',columns:1,weight:1.3,redRows:6,whiteRows:0,breaks:[],evidence:'join-inferred'},
  {id:'S09',kind:'W',columns:2,weight:2.4,redRows:6,whiteRows:4,breaks:[3,6,9],evidence:'observed'},
  {id:'S10',kind:'N',columns:1,weight:1.35,redRows:4,whiteRows:0,breaks:[],evidence:'join-inferred'},
  {id:'S11',kind:'W',columns:2,weight:2.4,redRows:4,whiteRows:1,breaks:[2,4,7,9],evidence:'observed'},
  {id:'S12',kind:'N',columns:1,weight:1.35,redRows:4,whiteRows:0,breaks:[],evidence:'join-inferred'},
  {id:'S13',kind:'W',columns:2,weight:2.4,redRows:4,whiteRows:1,breaks:[2,4,7,9],evidence:'observed'},
  {id:'S14',kind:'N',columns:2,weight:2.0,redRows:3,whiteRows:0,breaks:[],evidence:'join-inferred'},
  {id:'S15',kind:'W',columns:4,weight:4.0,redRows:3,whiteRows:1,breaks:[3,6,9],evidence:'observed'},
 ]
};
let axis=1,position=0;
const total=elevationSpec.modules.reduce((n,m)=>n+m.weight,0);
for(const m of elevationSpec.modules){
 m.firstAxis=axis;m.lastAxis=axis+m.columns-1;axis+=m.columns;
 m.from=position/total;position+=m.weight;m.to=position/total;
 m.sandRows=elevationSpec.residentialRows-m.redRows-m.whiteRows;
 m.openBalconies=false;
 m.rowColours=Array.from({length:10},(_,i)=>i<m.redRows?'brick':i>=10-m.whiteRows?'pale':'sand');
}
