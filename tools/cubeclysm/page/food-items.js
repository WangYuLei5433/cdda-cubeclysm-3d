import { colorFor, shade } from './common-loot-kit.js';
import { FOOD_DATA } from './food-data.js';
import { foodSpan, foodDimensions } from './food-sizes.js';
import { foodPackages } from './food-packages.js';
import { foodProduce } from './food-produce.js';
import { foodMeals } from './food-meals.js';
import { foodSpecial } from './food-special.js';

const builders={...foodPackages,...foodProduce,...foodMeals,...foodSpecial};
const printed=new Set(['drink','ferment','preserve','ration','seasoning']);
const palette={
  coffee:0x8c694d, honey:0xb98d48, orange:0xc58954, strawberry:0xa76868,
  milk:0x839a98, wine:0x88586a, fish:0x647f8d, tomato:0xb36857,
};
export const FOOD_ITEMS=FOOD_DATA.map(([id,form,en,zh,ml,mm,pack,desc])=>{
  const build=builders[form];
  if(!build)throw new Error(`No food model builder for ${id}: ${form}`);
  const tone=Object.keys(palette).find(key=>id.includes(key));
  const data={id,form,en,pack,ml,mm,color:tone?shade(palette[tone],1.04):colorFor(id)};
  const longestSide=foodSpan(data);
  const itemDimensions=foodDimensions(data,longestSide);
  return {
    id, group:'items', preciseBounds:true, centerItem:true,
    source:'tools/cubeclysm/page/food-items.js',
    names:{en,...(zh&&{zh_CN:zh})},desc,longestSide,itemDimensions,
    ppm:printed.has(form)?165:118,
    build: prop=>build(prop,data),
  };
});
