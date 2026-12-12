// Shared photo library: full-size image, gallery thumbnail and alt text.
// Grids load the ~1000px thumbnail; the lightbox loads the full image.

const ALT_TEXT = {
  ROB00664: "Mother crouching with her toddler on a lamp-lit street at night",
  ROB00675: "Mother holding her baby son in front of a lit Christmas tree",
  ROB00688: "Toddler gazing up in wonder at festive lights at night",
  ROB04863: "Black-and-white overhead portrait of a baby floating in water",
  ROB09388: "Young family on the coast at sunset with a shipwreck behind them",
  "lchateau-drone-01":
    "Top-down aerial view of the L'Chateau villa, pool, gardens and courtyard",
  "lchateau-drone-02":
    "Aerial view of the L'Chateau villa and grounds against rolling hills",
  ROB01108: "Classic hatchback parked under a petrol station canopy at night",
  ROB01119: "Classic hatchback beneath a red-lit petrol station canopy at night",
  ROB01186: "Classic car on a dirt road under a single streetlight at night",
  ROB01192: "Low-angle detail of a classic car's front end in long grass at night",
  ROB06081: "Grey Ferrari supercar parked on a palm-lined street by the town hall",
  ROB06089: "Front three-quarter view of a grey Ferrari supercar under palm trees",
  ROB06101: "Close-up of a grey Ferrari's bonnet vents and headlight",
  ROB06102: "Grey Ferrari supercar on a palm-lined seafront promenade",
};

const baseName = (path) => String(path).split("/").pop().split(".")[0];

function make(name, src, thumb, fallbackAlt) {
  return {
    name,
    src,
    thumb: thumb || src,
    alt: ALT_TEXT[name] || fallbackAlt,
  };
}

/* Public folder photos (served as-is) */
function publicSet(folder, names, fallbackAlt) {
  return names.map((n) =>
    make(n, `/photos/${folder}/${n}.jpg`, `/photos/${folder}/thumbs/${n}.jpg`, fallbackAlt)
  );
}

export const PEOPLE = publicSet(
  "people",
  ["ROB00675", "ROB00664", "ROB09388", "ROB00688", "ROB04863"],
  "Portrait photograph by VoithóByRGH"
);

export const SPACES = publicSet(
  "spaces",
  ["lchateau-drone-01", "lchateau-drone-02"],
  "Aerial property photograph by VoithóByRGH"
);

/* Bundled photos: every file in src/assets/objects is picked up
   automatically; a same-named file in objects-thumbs is its thumbnail. */
function contextMap(ctx) {
  const out = {};
  ctx.keys().forEach((k) => {
    const mod = ctx(k);
    out[baseName(k)] = mod?.default ?? mod;
  });
  return out;
}

const objectsFull = contextMap(
  require.context("../assets/objects", false, /\.(jpe?g|png|webp)$/)
);
const objectsThumb = contextMap(
  require.context("../assets/objects-thumbs", false, /\.(jpe?g|png|webp)$/)
);

export const OBJECTS = Object.keys(objectsFull)
  .sort()
  .map((n) =>
    make(n, objectsFull[n], objectsThumb[n], "Automotive photograph by VoithóByRGH")
  );

export const IMAGES = Object.fromEntries(
  [...PEOPLE, ...SPACES, ...OBJECTS].map((img) => [img.name, img])
);
