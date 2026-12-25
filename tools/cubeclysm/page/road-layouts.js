// CDDA's layouts of the road vehicles, one per kit: the ids it serves and their mounts put together.
// Letters as in road-body.js; made from CDDA's vehicle-layouts.json, not by hand.
export const LAYOUTS = {
  hatch: {
    ids: 'car_hatch car_hatch_diesel car_hatch_rack',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    d    hOt',
      'hE   W    rcs  rs   Tm',
      'h    W    rs   rs   T',
      'hL   WO   d    d    hOt',
    ] },
  },
  wagon: {
    ids: 'car car_anmlcmpt car_diesel car_hybrid car_hybrid_rack car_luxury car_mayhem_tire_change car_rack electric_car',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    d    hOt  h',
      'hE   W    rcs  rs   rm   T',
      'hE   W    rs   rs   r    T',
      'hL   WO   d    d    hO   h',
    ] },
  },
  police: {
    ids: 'policecar policecar_k9',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    d    hOt  h',
      'hE   W    rcs  rsR  rm   T',
      'h    W    rs   rsU  r    T',
      'hL   WO   d    d    hO   h',
    ] },
  },
  fbi: {
    ids: 'car_fbi',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    d    hOt  hO',
      'hE   W    rcs  rs   rm   T',
      'h    W    rsU  rs   r    T',
      'hL   WO   d    d    h    h',
    ] },
  },
  coupe: {
    ids: 'car_coupe car_coupe_diesel_i4 car_coupe_diesel_v6 car_coupe_electric car_coupe_luxury_electric car_coupe_luxury_v6',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    WOt  h',
      'hE   W    rcs  WE   Tm',
      'h    W    rs   W    T',
      'hL   WO   d    WO   h',
    ] },
  },
  muscle: {
    ids: 'car_coupe_muscle',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    WOt  h',
      'hE   W    rcs  W    Tm',
      'h    W    rs   W    T',
      'hL   WO   d    WO   h',
    ] },
  },
  sportscoupe: {
    ids: 'car_coupe_sports_electric car_coupe_sports_v12 car_coupe_sports_v6',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    WOt  h',
      'hE   W    rcs  WE   Tm',
      'h    W    rs   W    T',
      'hL   WO   d    WO   h',
    ] },
  },
  sports: {
    ids: 'car_sports car_sports_electric',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    ht   hO',
      'hE   W    rcs  rm   T',
      'hE   W    rs   r    T',
      'hL   WO   d    h    hO',
    ] },
  },
  racing: {
    ids: 'car_racing_electric',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    h    hO',
      'hE   W    rcs  r    T',
      'h    W    rs   r    T',
      'hL   WO   d    h    hO',
    ] },
  },
  super: {
    ids: 'car_super_electric car_super_electric_alt car_super_v12',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    ht   hO',
      'T    W    rcs  WE   hmE',
      'T    W    rs   W    hE',
      'hL   WO   d    h    hO',
    ] },
  },
  brake: {
    ids: 'car_shootingbrake_electric car_shootingbrake_v12 car_shootingbrake_v8',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    ht   hO',
      'hE   W    rcs  rm   TE',
      'h    W    rs   r    T',
      'hL   WO   d    h    hO',
    ] },
  },
  longbrake: {
    ids: 'car_shootingbrake_long_electric car_shootingbrake_long_v12 car_shootingbrake_long_v8',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    h    ht   hO',
      'hE   W    rcs  rs   rm   TE',
      'h    W    rs   rs   r    T',
      'hL   WO   d    h    h    hO',
    ] },
  },
  mini: {
    ids: 'car_mini',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    hOt',
      'hE   W    rcs  dm',
      'h    W    rs   d',
      'hL   WO   d    hOt',
    ] },
  },
  micro: {
    ids: 'car_micro car_micro_electric car_micro_hybrid',
    grid: { x: 1, y: -1, rows: [
      'WOL  d    hOt',
      'WE   rcs  dm',
      'WE   rs   d',
      'WOL  d    hO',
    ] },
  },
  scompact: {
    ids: 'scompact scompact_electric scompact_hybrid',
    grid: { x: 1, y: -1, rows: [
      'WOL  d    hOt',
      'WE   rcs  dmE',
      'WOL  d    hO',
    ] },
  },
  tandem: {
    ids: 'scompact_tandem_hboard scompact_tandem_stow scompact_tandem_electric_hboard scompact_tandem_electric_stow',
    grid: { x: 1, y: -1, rows: [
      'WOL  d    ht   hO',
      'WE   rcs  rs   hBm',
      'WOL  d    h    hO',
    ] },
  },
  tandem2: {
    ids: 'scompact_tandem_2wheel_hboard scompact_tandem_2wheel_stow scompact_tandem_electric_2wheel_hboard scompact_tandem_electric_2wheel_stow',
    grid: { x: 1, y: -1, rows: [
      'WL   d    ht   hm',
      'WOE  rcs  rs   hBOE',
      'WL   d    h    h',
    ] },
  },
  tandem3: {
    ids: 'scompact_tandem_3wheel_hboard scompact_tandem_3wheel_stow scompact_tandem_electric_3wheel_hboard scompact_tandem_electric_3wheel_stow',
    grid: { x: 1, y: -1, rows: [
      'WL   d    ht   hO',
      'WOE  rcs  rs   hBE',
      'WL   d    h    hO',
    ] },
  },
  beetle: {
    ids: 'beetle',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    hO',
      'T    W    rcs  hE',
      'Tt   W    rs   h',
      'hL   WO   d    hO',
    ] },
  },
  town: {
    ids: 'car_town car_town_budget car_town_budget_superior car_town_diesel car_town_diesel_budget',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    d    WOt  h',
      'h    W    rcs  rs   W    Tm',
      'hE   W    r    rs   W    T',
      'h    W    rs   rs   W    T',
      'hL   WO   d    d    WO   h',
    ] },
  },
  limousine: {
    ids: 'limousine',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -    -    -',
      'hL   WO   d    h    h    h    h    d    hO   hr',
      'hE   W    rcs  W    rs   rs   rs   r    rs   T',
      'ht   W    rs   W    r    r    r    r    .    Tm',
      'hL   WO   d    h    h    h    h    d    hO   hr',
      '-    M    -    -    -    -    -    -    -    -',
    ] },
  },
  hearse: {
    ids: 'hearse',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   dr   Br   Wr   WrOt Br',
      'hE   W    rcs  Wr   r    rm   dr',
      'h    W    rs   Wr   r    r    dr',
      'hL   WO   dr   Br   Wr   WrO  Br',
    ] },
  },
  suv: {
    ids: 'suv suv_electric suv_electric_rack',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    d    ht   hOt  h',
      'hE   W    rcs  rs   r    rm   T',
      'h    W    rs   rs   r    r    T',
      'hL   WO   d    d    h    hO   h',
    ] },
  },
  policesuv: {
    ids: 'policesuv policesuv_k9 police_k9tpt',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    d    ht   hOt  h',
      'hE   W    rcs  rsR  rm   rm   T',
      'h    W    rs   rsU  r    r    T',
      'hOL  WO   d    d    h    hO   h',
    ] },
  },
  jeep: {
    ids: '4x4_car 4x4_car_diesel',
    grid: { x: 3, y: -1, rows: [
      '-    hL   WO   d    h    hO   h    -',
      '-    hE   W    rcs  r    rt   Tr   -',
      '-    h    W    rs   r    r    Trm  -',
      '-    hL   WO   d    h    hO   h    -',
    ] },
  },
  survivor: {
    ids: 'surv_car',
    grid: { x: 3, y: -1, rows: [
      '-    hL   WO   d    h    hOt  h',
      '-    hE   W    rcs  r    rm   T',
      '-    h    W    r    r    r    h',
      '-    hL   WO   h    h    hO   h',
    ] },
  },
  pickup: {
    ids: 'pickup pickup_corpses FM_early_pickup',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    W    ht   hO   h',
      'hE   W    rcs  Wr   .m   .    .',
      'h    W    rs   Wr   .    .    .',
      'hL   WO   d    W    h    hO   h',
    ] },
  },
  technical: {
    ids: 'pickup_technical',
    grid: { x: 3, y: -1, rows: [
      '-    hL   WO   d    h    hOt  h',
      '-    hE   W    rcs  Wr   rm   .',
      '-    h    W    rs   Wr   rs   .',
      '-    hL   WO   d    h    hOt  h',
    ] },
  },
  crewpickup: {
    ids: '4seat_pickup',
    grid: { x: 3, y: -1, rows: [
      'hL   WO   d    d    W    ht   hO   h',
      'hE   W    rcs  rs   Wr   .m   .    .',
      'h    W    rs   rs   Wr   .    .    .',
      'hL   WO   d    d    W    h    hO   h',
    ] },
  },
  longpickup: {
    ids: 'extended_pickup',
    grid: { x: 3, y: -1, rows: [
      'hL   WO   d    d    W    ht   hO   h    h',
      'hE   W    rcs  rs   Wr   .m   .    .    .',
      'h    W    rs   rs   Wr   .    .    .    .',
      'hL   WO   d    d    W    h    hO   h    h',
    ] },
  },
  minivan: {
    ids: 'van_mini van_mini_hybrid',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    d    Wt   hO   h',
      'hE   W    rcs  rs   rs   r    Tm',
      'hE   W    rs   rs   rs   r    T',
      'hL   WO   d    d    W    hO   h',
    ] },
  },
  fullvan: {
    ids: 'van_full-size van_full-size_hybrid',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    d    Wt   hO   h',
      'hE   W    rcs  rs   rs   r    Tm',
      'hE   W    rs   rs   rs   r    T',
      'hL   WO   d    d    W    hO   h',
    ] },
  },
  hippie: {
    ids: 'hippie_van',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    B    B    BOt  B',
      'hE   W    rcs  rs   rs   r    Tm',
      'h    W    rs   r    r    r    T',
      'hL   WO   d    B    S    BO   B',
    ] },
  },
  cargovan: {
    ids: 'van_cargo',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    B    Bt   BO   B',
      'hE   W    rcs  r    r    r    Dm',
      'h    W    rs   r    r    r    D',
      'hL   WO   d    B    D    BO   B',
    ] },
  },
  camper: {
    ids: 'van_camper van_motorhome traveler_van_motorhome',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    B    Bt   BO   B',
      'hE   W    rcs  rt   r    r    Dm',
      'h    W    rs   r    r    r    D',
      'hL   WO   d    B    D    BO   B',
    ] },
  },
  animalctrl: {
    ids: 'animalctrl',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    B    Dt   DO   B',
      'hE   W    rcs  Br   rm   r    Br',
      'h    W    rs   Br   r    r    Br',
      'hL   WO   d    B    D    DO   B',
    ] },
  },
  humvee: {
    ids: 'humvee humvee_gl humvee_tow',
    grid: { x: 3, y: -1, rows: [
      '.    hO   W    d    d    B    BO',
      '.    hL   WL   rcst rs   r    Tm',
      '.    hE   W    r    r    r    T',
      '.    hL   W    rst  rs   r    T',
      '.    hO   W    d    d    B    BO',
    ] },
  },
  armoredcar: {
    ids: 'armored_car armored_car_xedra_vanguard',
    grid: { x: 3, y: -1, rows: [
      '.    hO   W    d    d    B    BO',
      '.    hL   WL   rcst rs   r    Bm',
      '.    h    W    rsE  rs   r    D',
      '.    hL   W    rst  rs   r    B',
      '.    hO   W    d    d    B    BO',
    ] },
  },
  apc: {
    ids: 'apc apc-gl',
    grid: { x: 5, y: -2, rows: [
      'h    B    BO   BO   BO   BO   B    Bm   -',
      'h    WL   rcs  rs   rs   rs   rs   B    -',
      'h    B    BrE  r    r    r    r    D    -',
      'h    BL   rst  rs   rs   rs   rs   B    -',
      'h    B    BO   BO   BO   BO   B    Bm   -',
    ] },
  },
  aapc: {
    ids: 'aapc-gl aapc-mg',
    grid: { x: 5, y: -2, rows: [
      'h    B    BO   BO   BO   BO   B    Bm   -',
      'h    WL   rcs  rs   r    rs   r    B    -',
      'h    B    BrE  r    r    r    r    D    -',
      'h    BL   rst  rs   r    rs   r    B    -',
      'h    B    BO   BO   BO   BO   B    Bm   -',
    ] },
  },
  cube: {
    ids: 'cube_van cube_van_cheap',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -',
      'hL   WO   d    Bt   Br   Br   BrO  Br',
      'h    W    rcs  B    r    r    r    Sr',
      'hE   W    r    B    r    r    r    Sr',
      'h    W    rs   B    r    r    r    Sr',
      'hL   WO   d    Bt   Br   Br   BrO  Br',
      '-    M    -    -    -    -    -    -',
    ] },
  },
  fridge: {
    ids: 'fridge_van',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -',
      'hL   WO   d    Bt   Br   Br   BrO  Br',
      'h    W    rcs  B    r    r    r    Br',
      'hE   W    r    B    r    r    r    Srm',
      'h    W    rs   B    r    r    r    Brm',
      'hL   WO   d    Bt   Br   Br   BrO  Br',
      '-    M    -    -    -    -    -    -',
    ] },
  },
  ambulance: {
    ids: 'ambulance',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -',
      'hL   WO   d    Bt   Br   Br   BrO  Br',
      'h    W    rcs  BR   r    r    r    BrR',
      'hE   W    r    BU   rs   r    r    dr',
      'h    W    rs   BR   r    r    r    BrU',
      'hL   WO   d    Bt   Dr   Br   BrO  Br',
      '-    M    -    -    -    -    -    -',
    ] },
  },
  food: {
    ids: 'food_truck food_truck_delivery_mission',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -',
      'hL   WO   dr   Brt  Br   BrO  Br',
      'h    W    rcs  r    r    r    Brm',
      'hE   W    r    r    r    r    Dr',
      'h    W    rs   r    r    r    Br',
      'hL   WO   dr   Br   Wr   BrO  Br',
      '-    M    -    -    -    -    -',
    ] },
  },
  taco: {
    ids: 'food_truck_taco',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -',
      'hL   WO   dr   Br   Brt  Br   BrO  Br',
      'h    W    rcs  Br   r    r    r    Brm',
      'hE   W    r    Dr   r    r    r    Dr',
      'h    W    rs   Br   r    r    r    Br',
      'hL   WO   dr   Br   Wr   Wr   BrO  Br',
      '-    M    -    -    -    -    -    -',
    ] },
  },
  icecream: {
    ids: 'icecream_truck',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -',
      'hL   WO   dr   Brt  Br   BrO  Br',
      'h    W    rcs  r    r    r    Brm',
      'hE   W    r    r    r    r    dr',
      'h    W    rs   r    r    r    Br',
      'hL   WO   dr   Br   Wr   BrO  Br',
      '-    M    -    -    -    -    -',
    ] },
  },
  prisoner: {
    ids: 'prisoner_van_1',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -',
      'hO   W    dr   Brt  Br   Br   Br   BrO',
      'hL   WL   rcs  Br   r    r    r    Dr',
      'h    WE   r    Br   Br   Br   Br   Br',
      'hL   WL   rs   Br   r    r    r    Drm',
      'hO   W    dr   Brt  Br   Br   Br   BrO',
      '-    M    -    -    -    -    -    -',
    ] },
  },
  security: {
    ids: 'security_van',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -',
      'hO   W    dr   Brt  Br   Br   Br   BrO',
      'hL   WL   rcs  Br   r    r    r    Br',
      'h    WE   r    Br   r    r    r    Dr',
      'hL   WL   rs   Br   r    rs   r    Brm',
      'hO   W    dr   Brt  dr   Br   Br   BrO',
      '-    M    -    -    -    -    -    -',
    ] },
  },
  swat: {
    ids: 'truck_swat',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -',
      'hOL  W    d    Brt  Br   Br   Br   BrO',
      'h    W    rcsU Br   rs   rs   rs   Br',
      'h    WE   r    r    r    r    r    Dr',
      'h    W    rsR  Br   rs   rs   rs   Br',
      'hOL  W    d    Brt  Dr   Br   Br   BrO',
      '-    M    -    -    -    -    -    -',
    ] },
  },
  rv: {
    ids: 'rv',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -    -',
      'h    WO   dr   Br   Br   Brt  BrO  BrOt Br',
      'hL   W    rcs  Br   rs   r    r    r    Br',
      'hL   W    rE   Dr   r    r    r    r    Br',
      'hL   W    rs   Br   r    r    r    r    Br',
      'h    WO   dr   Br   Dr   Br   BrO  BrO  Br',
      '-    M    -    -    -    -    -    -    -',
    ] },
  },
  methlab: {
    ids: 'meth_lab',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -    -',
      'hL   WO   dr   Br   Br   Br   BrO  BrOt Br',
      'h    W    rcs  Br   r    r    r    r    Brm',
      'h    W    rE   Dr   r    r    r    r    Dr',
      'h    W    rs   Br   r    r    r    r    Br',
      'hL   WO   dr   Br   Dr   Br   BrO  BrO  Br',
      '-    M    -    -    -    -    -    -    -',
    ] },
  },
  luxrv: {
    ids: 'lux_rv',
    grid: { x: 1, y: -2, rows: [
      'M    -    -    -    -    -    -    -    -    -    -',
      'WO   dr   Br   Br   Wr   Wr   Wr   Br   BrO  WrOt Br',
      'WL   rcs  Br   rt   r    r    r    Br   r    r    Br',
      'W    rE   Dr   r    r    r    r    Dr   r    r    Br',
      'WL   rs   Br   r    rs   r    rs   Br   r    r    Brm',
      'WO   dr   Br   Dr   Wr   Wr   Wr   Br   BrO  WrOt Br',
      'M    -    -    -    -    -    -    -    -    -    -',
    ] },
  },
  survrv: {
    ids: 'surv_rv',
    grid: { x: 1, y: -2, rows: [
      'M    -    -    -    -    -    -    -    -    -    -',
      'WO   dr   Br   Br   Wr   Wr   Wr   Br   BrO  BrOt Br',
      'WL   rcs  Br   rt   r    r    rs   Br   r    r    Br',
      'W    rsE  r    r    r    r    r    r    r    r    Br',
      'WL   rs   Br   r    r    r    rs   Br   r    r    Brm',
      'WO   dr   Br   dr   Wr   Wr   Wr   Br   BrO  BrOt Br',
      'M    -    -    -    -    -    -    -    -    -    -',
    ] },
  },
  bus: {
    ids: 'bus bus_rack',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -    -    -    -    -    -    -',
      'hL   WO   Wr   hr   Wr   Wr   Wr   Wr   Wr   Wr   WrO  WrO  Wr   Wr',
      'h    W    rcs  Br   rs   rs   rs   rs   rs   rs   rs   rs   rs   Wrm',
      'hE   W    r    r    r    r    r    r    r    r    r    r    rs   Wr',
      'h    W    r    rs   rs   rs   rs   rs   rs   r    rs   rs   rs   Wr',
      'hL   WO   dr   Wrt  Wrt  Wr   Wr   Wr   Wr   dr   WrO  WrO  Wr   Wr',
      '-    M    -    -    -    -    -    -    -    -    -    -    -    -',
    ] },
  },
  tourbus: {
    ids: 'bus_tour',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -    -    -    -    -    -    -',
      'hL   WO   Wr   Br   Br   Br   Br   Br   BrO  BrO  Wr   Wr   Wr   BrO',
      'h    W    rcs  Br   r    r    Br   r    r    Br   rt   rs   rs   Wrm',
      'hE   W    r    r    r    r    Dr   r    r    Dr   r    r    rs   Wr',
      'h    W    r    rs   rs   rs   Br   r    r    Br   r    rs   rs   Wr',
      'hL   WO   dr   Brt  Wrt  Wr   Br   Br   BrO  BrO  Wr   Wr   Wr   Br',
      '-    M    -    -    -    -    -    -    -    -    -    -    -    -',
    ] },
  },
  prisonbus: {
    ids: 'bus_prison',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -    -    -    -',
      'hL   WO   Wr   Wr   Wr   Wr   Wr   WrO  Wr   Wr   Wr',
      'h    W    rcs  rs   Wr   r    r    rO   r    r    Wrm',
      'hE   W    rs   r    dr   r    r    r    r    r    Dr',
      'h    W    r    r    Wr   r    r    rO   r    r    Wr',
      'hL   WO   dr   Wr   Wrt  drt  Wr   WrO  Wr   Wr   Wr',
      '-    M    -    -    -    -    -    -    -    -    -',
    ] },
  },
  schoolbus: {
    ids: 'schoolbus',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -    -    -    -',
      'hL   WO   Wr   Wr   Wr   Wr   Wr   WrO  Wr   Wr   Wr',
      'h    W    rcs  rs   rs   rs   rs   rOs  rs   rs   Wrm',
      'hE   W    r    r    r    r    r    r    r    r    Tr',
      'h    W    r    rs   rs   rs   rs   rOs  rs   rs   Wr',
      'hL   WO   dr   Wrt  Wrt  Wr   Wr   WrO  Wr   Wr   Wr',
      '-    M    -    -    -    -    -    -    -    -    -',
    ] },
  },
  fireengine: {
    ids: 'fire_engine',
    grid: { x: 1, y: -2, rows: [
      'WrO  dr   drt  Br   BrO  BrO  Br',
      'WL   rs   rs   rt   Brt  rRt  Tr',
      'WE   rcsR rs   rt   Brt  rt   Tr',
      'WrL  rs   rs   rt   Brt  rRt  Tr',
      'WrO  dr   drt  Br   BrO  BrO  Br',
    ] },
  },
  firetruck: {
    ids: 'fire_truck',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -    -    -',
      'h    WrOL dr   Br   dr   Wr   Br   Brt  BrO  Br',
      'hL   Wr   rcs  rsR  r    Wr   r    r    r    Br',
      'h    Wr   rE   rR   rs   Wr   r    r    rm   Dr',
      'hL   Wr   rs   rsR  r    Wr   r    r    r    Br',
      'h    WrOL dr   Br   dr   Wr   Br   Brt  BrO  Br',
      '-    M    -    -    -    -    -    -    -    -',
    ] },
  },
  flatbed: {
    ids: 'flatbed_truck',
    grid: { x: 2, y: -1, rows: [
      'hL   WO   d    ht   h    h    h    h    h    hO   h',
      'h    W    rcs  W    .    .    .    .    .    .    .',
      'hE   W    r    W    .    .    .    .    .    .    .',
      'h    W    rs   W    .    .    .    .    .    .    .',
      'hL   WO   d    ht   h    h    h    h    h    hO   h',
    ] },
  },
  military: {
    ids: 'military_cargo_truck military_cargo_truck_b',
    grid: { x: 3, y: -1, rows: [
      '.    hO   W    d    hm   h    hO   hO   h',
      '.    hL   W    rcst W    .s   .Os  .Os  .s',
      '.    hE   W    rst  W    .    .    .    .',
      '.    hL   W    rst  W    .s   .Os  .Os  .s',
      '.    hO   W    d    hm   h    hO   hO   h',
    ] },
  },
  tatra: {
    ids: 'tatra_truck',
    grid: { x: 3, y: -1, rows: [
      '-    h    WO   d    Wm   Br   BrO  BrO  Br',
      '.    hL   W    rcst Wr   r    r    r    r',
      '.    hE   W    rst  Wr   r    r    r    r',
      '.    hL   W    rst  Wr   r    r    r    r',
      '-    h    WO   d    Wm   Br   BrO  BrO  Br',
    ] },
  },
  semi: {
    ids: 'semi_truck semi_truck_scenario',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -    -    -',
      'hL   WO   d    Brt  Brt  B    -    .O   .O',
      'h    W    rcs  Br   r    B    .    .O   .O',
      'hE   W    r    Dr   r    B    .    .    .',
      'h    W    rs   Br   r    B    .    .O   .O',
      'hL   WO   d    Brt  Brt  B    -    .O   .O',
      '-    M    -    -    -    -    -    -    -',
    ] },
  },
  tow: {
    ids: 'underlift_tow_truck underlift_tow_truck_lack_wheels',
    grid: { x: 2, y: -2, rows: [
      '-    M    -    -    -    -    -',
      'hL   WO   d    Bt   .    .    .O',
      'h    W    rcs  WR   .    .    .O',
      'hE   W    r    WR   h    h    .',
      'h    W    rs   WR   .    .    .O',
      'hL   WO   d    Bt   .    .    .O',
      '-    M    -    -    -    -    -',
    ] },
  },
  trailer: {
    ids: 'truck_trailer truck_trailer_explosives',
    grid: { x: 5, y: -3, rows: [
      'Br   Br   Br   Br   Br   Br   BrO  BrO  Br   Br',
      'Br   r    r    r    r    r    rO   rO   r    Sr',
      'Br   r    r    r    r    r    r    r    r    Sr',
      'Br   r    r    r    r    r    rO   rO   r    Sr',
      'Br   Br   Br   Br   Br   Br   BrO  BrO  Br   Br',
    ] },
  },
  wiener: {
    ids: 'wienermobile',
    grid: { x: 1, y: -2, rows: [
      'M    -    -    -    -    -    -    -',
      'W    WrO  Wr   Wr   Wrt  Br   BrO  Br',
      'WL   rcs  rs   r    rs   Br   r    Br',
      'W    rE   r    r    r    Dr   r    Br',
      'WL   rs   rs   r    rs   Br   r    Brm',
      'W    WrO  Wr   dr   Wr   Br   BrO  Br',
      'M    -    -    -    -    -    -    -',
    ] },
  },
  solar: {
    ids: 'rara_x',
    grid: { x: 1, y: -2, rows: [
      '-    -    .    .    .    -    -',
      'W    dO   Wr   W    .    .    .',
      'W    rcs  rLE  WrE  .    .    .O',
      'W    dO   Wr   W    .    .    .',
      '-    -    .    .    .    -    -',
    ] },
  },
  chassis: {
    ids: 'car_chassis',
    grid: { x: 2, y: -1, rows: [
      '.    .    .    .    .Ot  .',
      '.    .    .s   .    .    .',
      '.    .    .    .    .    .',
      '.    .    .    .    .O   .',
    ] },
  },
  cannon: {
    ids: 'cannon_3in cannon_3in_plugged',
    grid: { x: 0, y: -1, rows: [
      '.O',
      '.',
      '.O',
    ] },
  },
};
