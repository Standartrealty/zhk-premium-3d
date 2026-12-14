// Proportions traced from the supplied whole-floor plan. The approved 112 m
// frontage remains the scale anchor; these are not surveyed metric dimensions.
export const geometryDimensions={frontage:112,mainDepth:17.3,longReturn:66,shortReturn:26.5,longWidth:18,shortWidth:17.5};
export const footprint=[[-56,-25],[56,-25],[56,1.5],[38.5,1.5],[38.5,-7.7],[-38,-7.7],[-38,41],[-56,41]];
export const wingVolumes=[[0,-16.35,112,17.3],[-47,16.65,18,48.7],[47.25,-3.1,17.5,9.2]];
export const courtBoundary=[[-36.4,-6.1],[36.9,-6.1],[36.9,-.5],[-36.4,39.4]];
// Court projections are deeper than the street crown projections in the plan/render.
export function facadeProjection(kind,use){
    return kind==='W'?(use==='court'?1.85:use==='street'?1.10:1.55):kind==='L'?.06:.125;
}
