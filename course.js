// TurboGoat alpine jetpack course (1280x720, y down, goat starts at x=0, y=420)
export const LENGTH = 12000;

export const bolts = [
  // Opening scoop & first climb (6 bolts -> Turbo 1 ignites around x=1070)
  { x: 350, y: 425 },
  { x: 495, y: 455 },
  { x: 640, y: 435 },
  { x: 780, y: 385 },
  { x: 925, y: 330 },
  { x: 1070, y: 295 },

  // First crest & crystal gate (Ice #1..#3 inside Turbo 1 window)
  { x: 1215, y: 285 },
  { x: 1360, y: 300 }, // over Ice #1 (h=175)
  { x: 1505, y: 345 },
  { x: 1645, y: 400 },
  { x: 1790, y: 420 },
  { x: 1930, y: 370 },
  { x: 2070, y: 325 }, // over Ice #2 (h=155)
  { x: 2215, y: 305 },
  { x: 2355, y: 265 },
  { x: 2495, y: 235 }, // over Ice #3 (h=265)
  { x: 2640, y: 245 },

  // Powder bowl slalom (deep trough, rebuilding Charge 2 -> Turbo 2)
  { x: 2775, y: 300 },
  { x: 2905, y: 375 },
  { x: 3030, y: 450 },
  { x: 3170, y: 495 },
  { x: 3315, y: 480 },
  { x: 3450, y: 420 },
  { x: 3585, y: 360 }, // over Ice #4 (h=150)
  { x: 3720, y: 305 },
  { x: 3860, y: 255 },
  { x: 4000, y: 220 }, // over Ice #5 (h=290)
  { x: 4145, y: 235 },
  { x: 4280, y: 295 },

  // Glacier hopscotch (fast valley dip, kicker hop, soaring peak)
  { x: 4405, y: 375 },
  { x: 4530, y: 450 },
  { x: 4670, y: 490 },
  { x: 4815, y: 465 },
  { x: 4950, y: 405 },
  { x: 5085, y: 340 }, // over Ice #6 (h=165)
  { x: 5230, y: 315 },
  { x: 5370, y: 360 },
  { x: 5510, y: 410 },
  { x: 5650, y: 365 },
  { x: 5780, y: 290 },
  { x: 5915, y: 225 },
  { x: 6055, y: 205 }, // over Ice #7 (h=305)
  { x: 6200, y: 225 },
  { x: 6335, y: 290 },

  // Serpent spine (wide dramatic valleys & twin kickers)
  { x: 6460, y: 370 },
  { x: 6585, y: 445 },
  { x: 6720, y: 495 },
  { x: 6865, y: 495 },
  { x: 7000, y: 435 },
  { x: 7130, y: 365 }, // over Ice #8 (h=140)
  { x: 7270, y: 320 },
  { x: 7415, y: 300 }, // over Ice #9 (h=195)
  { x: 7555, y: 255 },
  { x: 7695, y: 210 },
  { x: 7840, y: 190 }, // over Ice #10 (h=320)
  { x: 7985, y: 215 },
  { x: 8115, y: 285 },

  // Twin peaks (deep plunge into max-height showcase spire)
  { x: 8240, y: 370 },
  { x: 8365, y: 450 },
  { x: 8500, y: 500 },
  { x: 8645, y: 490 },
  { x: 8780, y: 425 },
  { x: 8915, y: 350 }, // over Ice #11 (h=145)
  { x: 9045, y: 280 },
  { x: 9180, y: 225 },
  { x: 9325, y: 185 }, // over Ice #12 (h=325)
  { x: 9470, y: 195 },
  { x: 9605, y: 255 },

  // Avalanche sprint (high-speed rhythmic slalom)
  { x: 9730, y: 335 },
  { x: 9855, y: 415 },
  { x: 9990, y: 470 },
  { x: 10135, y: 455 },
  { x: 10265, y: 390 },
  { x: 10400, y: 320 }, // over Ice #13 (h=185)
  { x: 10540, y: 265 },
  { x: 10680, y: 230 }, // over Ice #14 (h=280)
  { x: 10825, y: 245 },
  { x: 10955, y: 310 },

  // Summit finale (kicker -> victory spire -> finish ribbon)
  { x: 11085, y: 350 }, // over Ice #15 (h=160)
  { x: 11225, y: 325 },
  { x: 11360, y: 275 },
  { x: 11500, y: 240 }, // over Ice #16 (h=265)
  { x: 11645, y: 260 },
  { x: 11780, y: 310 },
];

export const ice = [
  // First crest & crystal gate
  { x: 1360, h: 175 }, // safeY <= 390
  { x: 2070, h: 155 }, // safeY <= 410
  { x: 2500, h: 265 }, // safeY <= 300

  // Powder bowl slalom
  { x: 3585, h: 150 }, // safeY <= 415
  { x: 4000, h: 290 }, // safeY <= 275

  // Glacier hopscotch
  { x: 5095, h: 165 }, // safeY <= 400
  { x: 6055, h: 305 }, // safeY <= 260

  // Serpent spine
  { x: 7135, h: 140 }, // safeY <= 425
  { x: 7415, h: 195 }, // safeY <= 370
  { x: 7840, h: 320 }, // safeY <= 245

  // Twin peaks
  { x: 8935, h: 145 }, // safeY <= 420
  { x: 9325, h: 325 }, // safeY <= 240

  // Avalanche sprint
  { x: 10400, h: 185 }, // safeY <= 380
  { x: 10680, h: 280 }, // safeY <= 285

  // Summit finale
  { x: 11085, h: 160 }, // safeY <= 405
  { x: 11500, h: 265 }, // safeY <= 300
];
