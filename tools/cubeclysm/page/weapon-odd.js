import { blob, cyl, flat, loop } from './item-kit.js';
import { coatedFinish, gripFinish } from './weapon-finishes.js';
import { box, chain, dark, finish, iron, leather, metal, plate, rail, wood } from './weapon-kit.js';

function weight(p,name,x,z,r=.066) {
  blob(p,name,[r,r*.86,r],[x,r*.71,z],iron,metal,3,7);
}

export function makeOdd(p,spec) {
  const {base}=spec;
  const f=finish(spec);
  const y=.066;
  if(base==='bolas') {
    const rope=gripFinish('bolas-twine',0x9f8061,'cord');
    const ends=[[-.44,.062,-.21],[.32,.062,.27],[.41,.062,-.25]];
    for(const [i,[x,h,z]] of ends.entries()) {
      chain(p,`rope-${i}`,[[0,y,0],[x*.35,y,z*.38-.025],[x*.57,y,z*.77+.019],[x,h,z]],.017,rope);
      weight(p,`throwing-weight-${i}`,x,z);
    }
    return;
  }
  if(base==='net') {
    const twine=gripFinish('net-cord',0x9a8969,'cord');
    // Folded and open enough to read the holes, with sinkers along the hem.
    for(let i=0;i<10;i++) {
      const a=-.45+i*.1;
      chain(p,`longitudinal-mesh-${i}`,[[a,y,-.31],[a-.023,y+.027,-.1],[a+.021,y-.015,.14],[a,y,.31]],.008,twine);
    }
    for(let i=0;i<8;i++) {
      const z=-.31+i*.089;
      chain(p,`cross-mesh-${i}`,[[-.45,y,z],[-.18,y+.025,z+.012],[.17,y-.02,z-.012],[.45,y,z]],.008,twine);
    }
    for(const x of [-.45,-.23,0,.23,.45]) for(const z of [-.31,.31]) weight(p,`net-sinker-${x}-${z}`,x,z,.026);
    return;
  }
  if(base==='bullwhip'||base==='bullwhip_razor') {
    const scourge=base==='bullwhip_razor';
    const handle=gripFinish(base,scourge?0x473030:0x68452c,'diamond');
    rail(p,'leather-handle',[-.47,y,0],[-.20,y,0],.038,.032,handle);
    cyl(p,'handle-collar','x',[-.235,y,0],.045,.032,8,scourge?iron:wood);
    if(scourge) {
      for(let k=0;k<9;k++) {
        const z=(k-4)*.067, x=.42-Math.abs(k-4)*.028;
        chain(p,`leather-tail-${k}`,[[-.23,y,0],[-.105,y+.014,z*.52],[.22,y-.012,z*.83],[x,y-.024,z]],.009,leather);
        plate(p,`metal-razor-tip-${k}`,[[x-.019,z-.013],[x+.037,z-.019],[x+.060,z],[x+.021,z+.018]],y-.024,.009,f.blade,metal);
      }
    } else {
      const points=[[-.22,y,0],[-.083,y,-.05],[.107,y,-.174],[.317,y,-.207],[.468,y,-.105],[.465,y,.084],[.324,y,.206],[.105,y,.205],[-.046,y,.123],[.015,y,.017],[.169,y,.006],[.206,y,.080]];
      for(let k=1;k<points.length;k++) {
        const radius=.024-k*.0015;
        rail(p,`braided-leather-${k}`,points[k-1],points[k],radius+.0015,radius,gripFinish(`whip-${k}`,k%2?0x6f4931:0x795135,'diamond'));
      }
    }
    return;
  }
  if(base==='grip_hook') {
    loop(p,'circular-steel-handle',[-.265,y,0],.171,.027,iron,metal,12);
    chain(p,'hook-shank',[[-.113,y,0],[.14,y,0],[.32,y,.055],[.405,y,.152],[.389,y,.253],[.298,y,.309]],.043,f.blade,metal);
    rail(p,'hook-tip',[.298,y,.309],[.177,y,.27],.044,.002,f.blade,metal);
    return;
  }
  if(base==='tazer') {
    box(p,'stun-gun-enclosure',-.022,.11,0,.80,.22,.37,dark);
    box(p,'rubber-grip-inset',-.13,.226,0,.45,.027,.27,gripFinish('stun-gun-grip',0x525961,'rubber'));
    box(p,'contrast-front-shroud',.331,.119,0,.142,.222,.349,coatedFinish('stun-gun-front',0x715b39,undefined,'plastic'));
    for(const z of [-.103,.103]) cyl(p,`contact-${z}`,'x',[.43,.139,z],.041,.119,7,f.blade,metal);
    box(p,'switch',.14,.249,0,.09,.032,.087,flat(0xbc7842));
    return;
  }
  if(base==='sharp_toothbrush') {
    rail(p,'plastic-toothbrush-handle',[-.49,y,0],[.275,y,0],.045,.029,coatedFinish('toothbrush',0x428a8c,undefined,'plastic'));
    rail(p,'rubber-toothbrush-pad',[-.416,y+.025,0],[-.078,y+.024,0],.023,.017,gripFinish('toothbrush-pad',0x274a56,'rubber'));
    plate(p,'ground-plastic-point',[[.165,-.026],[.30,-.032],[.50,0],[.235,.031]],y,.030,flat(0x65aaa3));
    return;
  }
  const lawn=base==='lawn_dart';
  rail(p,'dart-shaft',[-.43,y,0],[.418,y,0],lawn?.041:.016,lawn?.026:.021,lawn?coatedFinish('lawn-dart-shaft',0xbe5547,undefined,'plastic'):wood);
  for(const [i,sign] of [-1,1].entries()) {
    plate(p,`dart-fin-${i}`,[[-.475,0],[-.442,sign*.135],[-.243,sign*.102],[-.12,0]],y,.012,coatedFinish('dart-fins',lawn?0xe6b35b:0x8c765b,undefined,'paper'));
  }
  if(!lawn) cyl(p,'lead-weight','x',[.296,y,0],.052,.145,7,iron,metal);
  rail(p,'dart-point',[.362,y,0],[.499,y,0],.027,lawn?.009:.003,f.blade,metal);
}
