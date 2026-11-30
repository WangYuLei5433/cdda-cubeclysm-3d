import { denimP, knitP, speckle, woodP } from './item-kit.js';
import { bevel, clothP, cyl, path, plasticP, shade, steelP } from './common-loot-kit.js';
import { cutShape, oval, profile } from './item-workshop-kit.js';

export const white=clothP(0xe1ddd1);
export const dark=plasticP(0x35383c);
export const metal=steelP(0x88959a);
export const gold=steelP(0xc4a255);
export const leather=plasticP(0x79543e);
export const wood=woodP(0x9e774d);
export const glass=plasticP(0x65918d);
export const translucent={glass:true};

export function textile(id,color,mode='cotton') {
  const makers={
    cotton:clothP, denim:denimP, leather:plasticP, rubber:plasticP, felt:knitP,
    fur:c=>speckle(id,c,[shade(c,.82),shade(c,.93),shade(c,1.13)],.28),
    straw:c=>speckle(id,c,[shade(c,.79),shade(c,.94),shade(c,1.16)],.36),
    mail:c=>speckle(id,c,[0x495154,0x71828b,0xb1bab8],.62),
  };
  return makers[mode](color);
}

export function edge(color) { return clothP(shade(color,.72)); }

export function stitch(p,name,points,paint,r=.008) { path(p,name,points,r,paint); }

export function slider(p,x,y,z0,z1,paint=metal) {
  path(p,'zipper teeth',[[x,y,z0],[x,y,z1]],.008,paint);
  bevel(p,'zipper pull',[x-.016,y-.006,z0-.012,x+.017,y+.013,z0+.044],.003,paint);
}

export function ring(p,name,x,y,z,rx,rz,paint,{wall=.20,h=.045}={}) {
  profile(p,name,[[1-wall,y],[.98,y],[1,y+h*.24],[1,y+h*.78],[.96,y+h],[1-wall,y+h],[1-wall,y]],paint,{at:[x,z],scale:[rx,rz],sides:14});
}

export function buckle(p,x,y,z,w=.05) {
  const bounds=oval(x,z,w,w*.67,8);
  cutShape(p,'metal buckle',bounds,.022,metal,y,[oval(x,z,w*.64,w*.4,8)]);
  cyl(p,'buckle pin','z',[x,y+.013,z],.008,w*1.32,7,metal);
}

export function patch(p,name,x,y,z,w,h,paint) {
  bevel(p,name,[x-w/2,y,z-h/2,x+w/2,y+.027,z+h/2],.009,paint);
}
