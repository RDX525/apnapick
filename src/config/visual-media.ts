/** Optimized editorial photography. Parent surfaces provide a visual fallback. */
export const MEDIA = {
  puneCity: "/images/shaniwar-wada-cover.jpg",
  loginAtmosphere: "/media/site/login-atmosphere.jpg",
  restaurants: "/media/site/restaurants.jpg",
  foodDining: "/media/site/restaurants.jpg",
  cafes: "/media/site/cafes.jpg",
  barbers: "/media/site/barbers.jpg",
  plumbers: "/media/site/plumbers.jpg",
  beauty: "/media/site/beauty.jpg",
  clothingFashion: "/media/site/clothing-fashion.jpg",
  shoppingRetail: "/media/site/shopping-retail.jpg",
  homeRepair: "/media/site/home-repair.jpg",
  fitnessSports: "/media/site/fitness-sports.jpg",
  healthWellness: "/media/site/health-wellness.jpg",
  automotive: "/media/site/automotive.jpg",
  educationLearning: "/media/site/education-learning.jpg",
  curry: "/media/site/curry.jpg",
  biryani: "/media/site/biryani.jpg",
  pizza: "/media/site/pizza.jpg",
  noodles: "/media/site/noodles.jpg",
  thali: "/media/dish-thali.jpg",
  misalPav: "/media/site/misal-pav.jpg",
  pavBhaji: "/images/Pav%20Bhaji.jpeg",
  vegBowl: "/media/site/veg-bowl.jpg",
  coffee: "/media/site/coffee.jpg",
  cafeCoffee: "/media/cafe-coffee.jpg",
  barberCut: "/media/site/barber-cut.jpg",
  plumberWork: "/media/site/plumber-work.jpg",
} as const;

const CATEGORY_IMAGES: Record<string, string> = {
  "food-dining": MEDIA.foodDining,
  restaurants: MEDIA.restaurants,
  cafes: MEDIA.cafes,
  barbers: MEDIA.barbers,
  plumbers: MEDIA.plumbers,
  services: MEDIA.homeRepair,
  "home-repair": MEDIA.homeRepair,
  "beauty-personal-care": MEDIA.beauty,
  "clothing-fashion": MEDIA.clothingFashion,
  "shopping-retail": MEDIA.shoppingRetail,
  "fitness-sports": MEDIA.fitnessSports,
  gyms: MEDIA.fitnessSports,
  "health-wellness": MEDIA.healthWellness,
  dentists: MEDIA.healthWellness,
  automotive: MEDIA.automotive,
  "education-learning": MEDIA.educationLearning,
};

const ITEM_IMAGES: Record<string, string> = {
  "chicken curry": MEDIA.curry,
  biryani: MEDIA.biryani,
  "misal pav": MEDIA.misalPav,
  "pav bhaji": MEDIA.pavBhaji,
  "skin fade": MEDIA.barberCut,
  "filter coffee": MEDIA.coffee,
  "leaking tap repair": MEDIA.plumberWork,
  coffee: MEDIA.coffee,
  haircut: MEDIA.barberCut,
  thali: MEDIA.thali,
};

export function categoryCover(slug?: string | null, label?: string | null): string {
  if (slug && CATEGORY_IMAGES[slug]) return CATEGORY_IMAGES[slug];
  const key = `${slug ?? ""} ${label ?? ""}`.toLowerCase();
  if (
    key.includes("beauty") ||
    key.includes("skincare") ||
    key.includes("skin care") ||
    key.includes("perfume") ||
    key.includes("cosmetic") ||
    key.includes("makeup") ||
    key.includes("spa")
  ) {
    return MEDIA.beauty;
  }
  if (key.includes("cloth") || key.includes("fashion") || key.includes("boutique")) {
    return MEDIA.clothingFashion;
  }
  if (key.includes("shop") || key.includes("retail") || key.includes("store")) {
    return MEDIA.shoppingRetail;
  }
  if (key.includes("gym") || key.includes("fitness") || key.includes("sport")) {
    return MEDIA.fitnessSports;
  }
  if (
    key.includes("health") ||
    key.includes("wellness") ||
    key.includes("clinic") ||
    key.includes("dentist") ||
    key.includes("yoga")
  ) {
    return MEDIA.healthWellness;
  }
  if (key.includes("auto") || key.includes("car") || key.includes("garage")) {
    return MEDIA.automotive;
  }
  if (
    key.includes("educat") ||
    key.includes("school") ||
    key.includes("tutor") ||
    key.includes("coach") ||
    key.includes("learn")
  ) {
    return MEDIA.educationLearning;
  }
  if (key.includes("cafe") || key.includes("café") || key.includes("coffee")) {
    return MEDIA.cafes;
  }
  if (key.includes("barber") || key.includes("salon") || key.includes("groom")) {
    return MEDIA.barbers;
  }
  if (
    key.includes("plumb") ||
    key.includes("repair") ||
    key.includes("electric") ||
    key.includes("service")
  ) {
    return MEDIA.homeRepair;
  }
  return MEDIA.foodDining;
}

export function itemCover(name: string): string {
  return ITEM_IMAGES[name.toLowerCase()] ?? MEDIA.foodDining;
}

/**
 * Stand-in photographs by type of place, used until an owner adds their own.
 * Anywhere these appear, the page says so (see PLACEHOLDER_PHOTO_NOTE).
 */
const KIND_PHOTOS: [RegExp, string[]][] = [
  [/pizza|italian/, [MEDIA.pizza]],
  [/chinese|asian|thai|japanese|korean/, [MEDIA.noodles]],
  [/coffee|caf[eé]|bakery|tea|dessert/, [MEDIA.cafes, MEDIA.coffee, MEDIA.cafeCoffee]],
  [/fast food|street|snack/, [MEDIA.pavBhaji, MEDIA.misalPav]],
  [/indian|maharashtrian|punjabi|mughlai/, [MEDIA.curry, MEDIA.thali, MEDIA.biryani]],
  [/vegetarian|vegan|salad/, [MEDIA.vegBowl, MEDIA.thali]],
  [/hair|barber|salon|groom/, [MEDIA.barberCut, MEDIA.barbers]],
  [
    /restaurant|food|dining/,
    [
      MEDIA.restaurants,
      MEDIA.loginAtmosphere,
      MEDIA.thali,
      MEDIA.curry,
      MEDIA.vegBowl,
      MEDIA.misalPav,
    ],
  ],
  [
    /burger|chicken|american|seafood|middle eastern/,
    [MEDIA.loginAtmosphere, MEDIA.restaurants],
  ],
];

export const PLACEHOLDER_PHOTO_NOTE =
  "Photos show the type of place until the owner adds their own.";

/**
 * `position` is the place's position in a list, so neighbours of the same kind
 * get different photographs. Without it, the widest scene is used.
 */
export function listingCover(
  kind?: string | null,
  categorySlug?: string | null,
  position = 0,
): string {
  const key = (kind ?? "").toLowerCase();
  const photos = KIND_PHOTOS.find(([pattern]) => pattern.test(key))?.[1];
  return photos ? photos[position % photos.length]! : categoryCover(categorySlug, kind);
}
