// Items that are a piece of furniture (the machines of the crafting stations): the furniture model, at its own size.
import { NAMES } from './redo-kit.js';
import { FURNITURE_REDRAW } from './furniture-redraw.js';

const AS = {
  air_compressor_tool: 'f_air_compressor', pseudo_app_hd_compressor_unit: 'f_hd_compressor_unit', drill_press_tool: 'f_drill_press', fake_drop_hammer: 'f_drophammer', fake_mill_vertical: 'f_mill_vertical', fake_oil_press_industrial: 'f_oil_press_industrial', hydraulic_press_tool: 'f_hydraulic_press', power_hammer_tool: 'f_power_hammer', router_tool: 'f_router',
  screw_press: 'f_screw_press', screw_press_tool: ['f_screw_press', 2.5], fake_lathe: 'f_heavy_lathe', jointer_tool: 'f_jointer', planer_tool: 'f_planer', scutcheritem: 'f_scutch_breaker', bandsaw_tool: 'f_bandsaw', mitresaw_tool: 'f_mitresaw', fake_tire_changer: 'f_manual_tire_changer', manual_tire_changer: ['f_manual_tire_changer', 1.1],
  brick_oven_pseudo: 'f_clay_oven', fake_arc_furnace: 'f_arcfurnace_empty', fake_deep_fryer: 'f_deep_fryer', fake_fireplace: 'f_fireplace', oven: 'f_oven', oven_tool: 'f_oven', brazier: ['f_brazier', .55], fake_forge: 'f_forge', char_kiln: ['f_kiln_portable_empty', .85], fake_char_kiln: 'f_kiln_metal_empty', fake_clay_kiln: 'f_clay_kiln', steel_kiln_tool: 'f_steel_kiln', fake_woodstove: 'f_woodstove',
  pseudo_archery_target_bale: 'f_archery_target_bale', pseudo_archery_target_box: 'f_archery_target_box', pseudo_ergometer_mechanical: 'f_ergometer_mechanical', pseudo_exercise_machine: 'f_exercise', pseudo_treadmill_mechanical: 'f_treadmill_mechanical', pseudo_punching_bag: 'f_punching_bag', pseudo_training_dummy_heavy: 'f_training_dummy_heavy', pseudo_training_dummy_light: 'f_training_dummy_light',
  spinwheelitem: 'f_spinwheel', water_mill: ['f_water_mill', 1.5], wind_mill: 'f_wind_mill', centrifuge: 'f_centrifuge', butter_churn: 'f_butter_churn',
};
export const FURNISHED = Object.entries(AS).map(([id, of]) => {
  const [f, longestSide] = [of].flat(), src = FURNITURE_REDRAW.find((r) => r.id === f), n = NAMES[id];
  if (!src) throw new Error(`redo-tools-furnished.js: no furniture ${f}`);
  return { id, group: 'items', source: 'tools/cubeclysm/page/redo-tools-furnished.js', names: { en: n[0], zh_CN: n[1] }, preciseBounds: true, centerItem: true, ...(longestSide && { longestSide }), ppm: 112, build: src.build };
});
