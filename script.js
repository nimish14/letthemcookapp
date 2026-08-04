// Backup archive: mirrored on signup via sendBeacon (Formspree inbox + export).
const WAITLIST_EMAIL_ARCHIVE_ENDPOINT = 'https://formspree.io/f/mgojrglp';
const LTC_ANALYTICS_SURFACE = 'homepage_dinner_finder';
const ANALYTICS_CONSENT_KEY = 'ltc_analytics_consent';
const DINNER_DRAFT_KEY = 'ltc_dinner_finder_draft';
const LAST_ACTION_KEY = 'ltc_last_meaningful_action';
const SAVED_RECIPES_KEY = 'ltc_saved_preview_recipes';
const DINNER_SHARE_URL = 'https://www.letthemcookapp.com/#dinner-finder';

const DINNER_RESULT_IMAGES = Object.freeze({
  make_now: Object.freeze({
    avif: '/assets/dinners/dinner-make-now.avif',
    webp: '/assets/dinners/dinner-make-now.webp',
    jpg: '/assets/dinners/dinner-make-now.jpg'
  }),
  rescue_first: Object.freeze({
    avif: '/assets/dinners/dinner-rescue-first.avif',
    webp: '/assets/dinners/dinner-rescue-first.webp',
    jpg: '/assets/dinners/dinner-rescue-first.jpg'
  }),
  one_item_upgrade: Object.freeze({
    avif: '/assets/dinners/dinner-one-item-upgrade.avif',
    webp: '/assets/dinners/dinner-one-item-upgrade.webp',
    jpg: '/assets/dinners/dinner-one-item-upgrade.jpg'
  })
});

const EVENT_PARAMETER_ALLOWLIST = Object.freeze({
  analytics_consent_updated: ['consent_state'],
  mini_tool_viewed: ['viewport_type'],
  ingredients_started: ['input_method'],
  ingredients_submitted: [
    'ingredient_count',
    'must_use_selected',
    'time_limit',
    'dietary_preference',
    'appliance'
  ],
  results_generated: [
    'result_count',
    'exact_match_count',
    'fallback_used',
    'generation_mode'
  ],
  generation_failed: ['failure_type'],
  dinner_selected: ['result_position', 'result_type', 'missing_ingredient_count'],
  recipe_method_opened: ['result_position', 'result_type'],
  share_clicked: ['share_method', 'result_count'],
  waitlist_clicked: ['placement', 'previous_action'],
  waitlist_submitted: ['placement', 'previous_action'],
  mini_tool_reset: ['had_results']
});

const INGREDIENT_ALIASES = Object.freeze({
  eggs: 'egg',
  tomatoes: 'tomato',
  potatoes: 'potato',
  onions: 'onion',
  carrots: 'carrot',
  mushrooms: 'mushroom',
  peppers: 'bell pepper',
  capsicum: 'bell pepper',
  courgette: 'zucchini',
  courgettes: 'zucchini',
  chickpeas: 'chickpea',
  beans: 'bean',
  dal: 'lentil',
  daal: 'lentil',
  dals: 'lentil',
  lentils: 'lentil',
  noodles: 'noodle',
  tortillas: 'tortilla',
  'spring onions': 'spring onion',
  scallions: 'spring onion',
  coriander: 'cilantro',
  yoghurt: 'yogurt',
  'mixed veg': 'mixed vegetables',
  veggies: 'mixed vegetables',
  vegetables: 'mixed vegetables',
  'chicken breast': 'chicken',
  'chicken breasts': 'chicken',
  'tinned tuna': 'tuna',
  'canned tuna': 'tuna'
});

const DIETS_OMNIVORE = Object.freeze(['no_preference']);
const DIETS_VEGETARIAN = Object.freeze(['no_preference', 'vegetarian']);
const DIETS_VEGAN = Object.freeze(['no_preference', 'vegetarian', 'vegan']);
const PERISHABLE_INGREDIENTS = Object.freeze([
  'spinach',
  'mushroom',
  'herbs',
  'cilantro',
  'yogurt',
  'tomato',
  'zucchini',
  'chicken',
  'tuna'
]);

function recipe(
  id,
  name,
  ingredients,
  optional,
  upgrade,
  minutes,
  diets,
  appliances,
  description,
  method,
  flexible = false
) {
  return Object.freeze({
    id,
    name,
    ingredients: Object.freeze(ingredients),
    optional: Object.freeze(optional),
    upgrade,
    minutes,
    servings: 2,
    diets,
    appliances: Object.freeze(appliances),
    description,
    method: Object.freeze(method),
    flexible
  });
}

const DINNER_RECIPES = Object.freeze([
  recipe('garlic-chicken-spinach-rice', 'Garlic chicken and spinach rice', ['chicken', 'spinach', 'rice', 'garlic'], ['onion', 'lemon', 'yogurt'], null, 20, DIETS_OMNIVORE, ['stovetop'], 'A fast one-pan dinner that folds spinach into garlicky chicken and rice.', ['Cook the chicken with garlic and a little oil until browned and cooked through.', 'Add cooked rice and spinach; stir until the spinach wilts.', 'Season, add lemon if available, and serve.']),
  recipe('chicken-tomato-pasta', 'Chicken and tomato pasta', ['chicken', 'tomato', 'pasta', 'garlic'], ['onion', 'cheese'], 'cheese', 30, DIETS_OMNIVORE, ['stovetop'], 'A simple tomato pasta with browned chicken and plenty of garlic.', ['Brown the chicken thoroughly in a wide pan.', 'Add garlic and tomato, then simmer while the pasta cooks.', 'Toss together and check that the chicken is fully cooked before serving.']),
  recipe('chicken-vegetable-tray', 'Chicken and vegetable tray dinner', ['chicken', 'mixed vegetables', 'potato'], ['garlic', 'lemon'], 'lemon', 45, DIETS_OMNIVORE, ['oven'], 'A hands-off tray dinner with crisp vegetables and roast chicken.', ['Cut everything into even pieces and spread on a tray.', 'Roast until the vegetables are tender and the chicken is fully cooked.', 'Rest briefly, season and finish with lemon if available.']),
  recipe('air-fryer-chicken-potato', 'Air-fryer chicken and potatoes', ['chicken', 'potato', 'garlic'], ['bell pepper', 'yogurt'], 'yogurt', 30, DIETS_OMNIVORE, ['air_fryer'], 'Crisp potatoes and bite-size chicken cooked in one air-fryer basket.', ['Cut the chicken and potato into small, even pieces and season.', 'Air-fry in a single layer, shaking the basket halfway through.', 'Check the chicken is fully cooked before serving.']),
  recipe('egg-fried-rice', 'Quick egg fried rice', ['egg', 'rice', 'onion'], ['mixed vegetables', 'spring onion', 'garlic'], 'spring onion', 15, DIETS_VEGETARIAN, ['stovetop'], 'A quick fried rice that turns cooked rice and eggs into a complete supper.', ['Soften the onion and any vegetables in a hot pan.', 'Push them aside, scramble the eggs, then add the rice.', 'Stir-fry until piping hot and season to taste.']),
  recipe('spinach-mushroom-omelette', 'Spinach and mushroom omelette', ['egg', 'spinach', 'mushroom'], ['onion', 'cheese'], 'cheese', 15, DIETS_VEGETARIAN, ['stovetop'], 'A soft omelette packed with mushrooms and wilted spinach.', ['Cook the mushrooms until browned, then wilt the spinach.', 'Pour in beaten eggs and cook over medium-low heat.', 'Fold when just set and serve immediately.']),
  recipe('microwave-egg-rice-bowl', 'Microwave egg and rice bowl', ['egg', 'rice'], ['spinach', 'tomato', 'spring onion'], 'spinach', 15, DIETS_VEGETARIAN, ['microwave'], 'A fast bowl of hot rice, vegetables and gently cooked egg.', ['Heat the rice and any vegetables until piping hot.', 'Add beaten egg in a microwave-safe bowl and cook in short bursts, stirring between each.', 'Stop when the egg is fully set, season and serve.']),
  recipe('tomato-egg-toast', 'Tomato eggs on toast', ['egg', 'tomato', 'bread'], ['garlic', 'cheese'], 'cheese', 15, DIETS_VEGETARIAN, ['stovetop'], 'Soft tomato eggs piled onto crisp toast.', ['Toast the bread and set it aside.', 'Cook chopped tomato until juicy, then stir in beaten egg.', 'Cook until set and spoon over the toast.']),
  recipe('garlic-tomato-pasta', 'Garlic tomato pasta', ['pasta', 'tomato', 'garlic'], ['onion', 'spinach', 'herbs'], 'herbs', 20, DIETS_VEGAN, ['stovetop'], 'A bright pantry pasta with a quick garlicky tomato sauce.', ['Cook the pasta until tender.', 'Gently cook the garlic, add tomato and simmer into a loose sauce.', 'Toss with the pasta and any herbs or spinach.']),
  recipe('mushroom-spinach-pasta', 'Mushroom and spinach pasta', ['pasta', 'mushroom', 'spinach', 'garlic'], ['cheese', 'yogurt'], 'cheese', 20, DIETS_VEGETARIAN, ['stovetop'], 'A savoury mushroom pasta finished with wilted spinach.', ['Cook the pasta and reserve a splash of cooking water.', 'Brown the mushrooms with garlic, then add spinach.', 'Toss with the pasta and enough cooking water to coat.']),
  recipe('roasted-tomato-pasta', 'Roasted tomato pasta', ['pasta', 'tomato', 'garlic'], ['onion', 'bell pepper'], 'bell pepper', 30, DIETS_VEGAN, ['oven'], 'Roasted tomatoes make an easy, deeply flavoured pasta sauce.', ['Roast tomato and garlic until soft and lightly browned.', 'Cook the pasta while the vegetables roast.', 'Crush the roast vegetables and toss through the pasta.']),
  recipe('lentil-tomato-stew', 'Tomato lentil stew', ['lentil', 'tomato', 'onion', 'garlic'], ['carrot', 'spinach'], 'spinach', 30, DIETS_VEGAN, ['stovetop'], 'A warming lentil stew that welcomes whatever vegetables need using.', ['Soften the onion and garlic in a saucepan.', 'Add lentils, tomato and enough water; simmer until the lentils are tender.', 'Stir in any quick-cooking greens and season.']),
  recipe('potato-tomato-dal-khichdi', 'Potato and tomato dal khichdi', ['rice', 'lentil', 'potato', 'tomato'], ['onion', 'garlic'], 'cilantro', 20, DIETS_VEGAN, ['stovetop'], 'A one-pot khichdi with rice, dal, potato and tomato cooked until comforting and tender.', ['Rinse the rice and dal, then cut the potato and tomato into small pieces.', 'Simmer everything together with water and seasoning until the rice, dal and potato are completely tender.', 'Stir well, check the consistency and finish with cilantro if available.']),
  recipe('tomato-dal-rice', 'Tomato dal with rice', ['lentil', 'rice', 'tomato'], ['onion', 'garlic', 'potato'], 'cilantro', 20, DIETS_VEGAN, ['stovetop'], 'A simple tomato dal served with rice, with room for potato or aromatics already in your kitchen.', ['Cook the rice until tender.', 'Simmer the dal and tomato with water and seasoning until the lentils are fully cooked.', 'Stir in any cooked potato, finish with cilantro if available and serve with the rice.']),
  recipe('aloo-tamatar-rice', 'Aloo tamatar with rice', ['potato', 'tomato', 'rice'], ['onion', 'garlic', 'lentil'], 'cilantro', 20, DIETS_VEGAN, ['stovetop'], 'A quick potato and tomato curry served over rice, with dal as an optional addition.', ['Cut the potato small and simmer or saute until nearly tender.', 'Add the tomato, seasoning and a splash of water; cook until the potato is soft and the sauce thickens.', 'Serve with hot rice and add cooked dal or cilantro if available.']),
  recipe('microwave-lentil-rice', 'Microwave lentil rice bowl', ['lentil', 'rice', 'tomato'], ['spinach', 'yogurt'], 'yogurt', 15, DIETS_VEGAN, ['microwave'], 'A speedy bowl built from cooked lentils, rice and tomato.', ['Combine cooked lentils, cooked rice and tomato in a microwave-safe bowl.', 'Cover loosely and heat in short bursts until piping hot.', 'Stir well, season and add a cool topping if suitable.']),
  recipe('chickpea-tomato-skillet', 'Chickpea tomato skillet', ['chickpea', 'tomato', 'garlic'], ['spinach', 'onion'], 'spinach', 20, DIETS_VEGAN, ['stovetop'], 'A saucy chickpea skillet that works alone or over rice.', ['Cook garlic and onion if using until softened.', 'Add chickpeas and tomato, then simmer until thickened.', 'Fold through spinach if available and serve hot.']),
  recipe('chickpea-potato-tray', 'Roast chickpea and potato tray', ['chickpea', 'potato'], ['bell pepper', 'onion', 'garlic'], 'bell pepper', 45, DIETS_VEGAN, ['oven'], 'Crisp chickpeas and golden potatoes make a sturdy tray dinner.', ['Cut the potato small and dry the chickpeas well.', 'Season and roast on a roomy tray, turning once.', 'Cook until the potatoes are tender and the chickpeas are crisp.']),
  recipe('air-fryer-crispy-chickpeas', 'Air-fryer chickpea crunch bowl', ['chickpea', 'mixed vegetables'], ['rice', 'lemon'], 'lemon', 20, DIETS_VEGAN, ['air_fryer'], 'Crisp chickpeas add texture to a quick vegetable bowl.', ['Dry and season the chickpeas, then air-fry until crisp.', 'Cook or reheat the vegetables separately as needed.', 'Combine, finish with lemon if available and serve.']),
  recipe('bean-tomato-tacos', 'Bean and tomato tacos', ['bean', 'tomato', 'tortilla'], ['onion', 'cheese', 'cilantro'], 'cilantro', 20, DIETS_VEGAN, ['stovetop'], 'Warm tortillas filled with saucy beans and fresh tomato.', ['Warm the beans with chopped tomato and onion if using.', 'Heat the tortillas in a dry pan.', 'Fill, add any suitable toppings and serve.']),
  recipe('microwave-bean-potato', 'Microwave bean potato bowl', ['bean', 'potato'], ['tomato', 'cheese', 'spring onion'], 'tomato', 20, DIETS_VEGAN, ['microwave'], 'A filling microwave potato topped with hot seasoned beans.', ['Pierce the potato and microwave until completely tender.', 'Heat the beans separately until piping hot.', 'Split the potato, add the beans and finish with available toppings.']),
  recipe('mushroom-garlic-noodles', 'Mushroom garlic noodles', ['noodle', 'mushroom', 'garlic'], ['spinach', 'spring onion'], 'spring onion', 15, DIETS_VEGAN, ['stovetop'], 'Fast noodles tossed with browned mushrooms and garlic.', ['Cook the noodles according to the packet.', 'Brown the mushrooms, then add garlic and any greens.', 'Toss in the drained noodles and season.']),
  recipe('chicken-noodles', 'Chicken vegetable noodles', ['chicken', 'noodle', 'mixed vegetables'], ['garlic', 'spring onion'], 'spring onion', 20, DIETS_OMNIVORE, ['stovetop'], 'A quick noodle stir-fry with chicken and mixed vegetables.', ['Cook the chicken pieces until browned and fully cooked.', 'Add the vegetables and stir-fry until tender.', 'Toss with cooked noodles and serve piping hot.']),
  recipe('tuna-tomato-pasta', 'Tuna tomato pasta', ['tuna', 'tomato', 'pasta'], ['garlic', 'onion'], 'lemon', 20, DIETS_OMNIVORE, ['stovetop'], 'A quick pantry pasta with tuna folded through tomato sauce.', ['Cook the pasta until tender.', 'Simmer tomato with garlic or onion if available.', 'Fold in the tuna, add the pasta and heat through.']),
  recipe('tuna-bean-bowl', 'Tuna and bean supper bowl', ['tuna', 'bean', 'tomato'], ['onion', 'lemon', 'herbs'], 'lemon', 15, DIETS_OMNIVORE, ['any'], 'A no-fuss bowl of tuna, beans and juicy tomato.', ['Drain the tuna and beans and chop the tomato.', 'Combine with onion or herbs if available.', 'Season, add lemon if available and serve.']),
  recipe('potato-egg-hash', 'Potato and egg hash', ['potato', 'egg', 'onion'], ['bell pepper', 'spinach'], 'spinach', 20, DIETS_VEGETARIAN, ['stovetop'], 'Crisp potato hash topped with just-set eggs.', ['Cut the potato small and cook until tender and crisp.', 'Add onion and any quick-cooking vegetables.', 'Add the eggs and cook until the whites and yolks reach your preferred doneness.']),
  recipe('mushroom-potato-bake', 'Mushroom potato bake', ['potato', 'mushroom', 'onion'], ['cheese', 'spinach'], 'cheese', 30, DIETS_VEGETARIAN, ['oven'], 'Thin potatoes and mushrooms baked until tender and golden.', ['Slice the potato thinly and cook the mushrooms briefly.', 'Layer in a baking dish with seasoning.', 'Bake until the potato is tender and the top is golden.']),
  recipe('air-fryer-potato-wraps', 'Crispy potato wraps', ['potato', 'tortilla'], ['bell pepper', 'onion', 'yogurt'], 'yogurt', 30, DIETS_VEGAN, ['air_fryer'], 'Crisp seasoned potato tucked into warm tortillas.', ['Cut the potato small, season and air-fry until crisp.', 'Warm the tortillas and prepare any toppings.', 'Fill the wraps and serve immediately.']),
  recipe('spinach-chickpea-wraps', 'Spinach chickpea wraps', ['chickpea', 'spinach', 'tortilla'], ['tomato', 'yogurt'], 'tomato', 15, DIETS_VEGAN, ['stovetop'], 'Warm chickpeas and wilted spinach rolled into tortillas.', ['Warm the chickpeas in a pan and season.', 'Add the spinach and cook just until wilted.', 'Spoon into warm tortillas with any suitable toppings.']),
  recipe('mushroom-bean-quesadillas', 'Mushroom bean quesadillas', ['mushroom', 'bean', 'tortilla', 'cheese'], ['onion', 'tomato'], 'tomato', 20, DIETS_VEGETARIAN, ['stovetop'], 'Crisp tortillas filled with mushrooms, beans and melted cheese.', ['Brown the mushrooms and warm the beans.', 'Fill the tortillas with the mixture and cheese.', 'Toast on both sides until crisp and the cheese has melted.']),
  recipe('tomato-cheese-toast', 'Roasted tomato cheese toast', ['bread', 'tomato', 'cheese'], ['garlic', 'herbs'], 'herbs', 15, DIETS_VEGETARIAN, ['oven'], 'Bubbling tomato and cheese toast for a very quick dinner.', ['Top the bread with tomato and cheese.', 'Bake until the bread is crisp and the cheese is bubbling.', 'Add herbs if available and serve hot.']),
  recipe('microwave-tomato-egg-cup', 'Microwave tomato egg cup', ['egg', 'tomato'], ['spinach', 'cheese', 'bread'], 'bread', 15, DIETS_VEGETARIAN, ['microwave'], 'A soft microwave egg cup with tomato and optional greens.', ['Beat the egg in a microwave-safe mug and stir in chopped tomato.', 'Cook in short bursts, stirring between each, until fully set.', 'Rest briefly, season and serve with bread if available.']),
  recipe('vegetable-fried-rice', 'Mixed vegetable fried rice', ['rice', 'mixed vegetables', 'onion'], ['garlic', 'spring onion'], 'spring onion', 20, DIETS_VEGAN, ['stovetop'], 'A flexible fried rice packed with mixed vegetables.', ['Cook the onion and vegetables in a hot pan.', 'Add cooked rice and stir-fry until piping hot.', 'Season and finish with spring onion if available.']),
  recipe('vegetable-noodles', 'Fast vegetable noodles', ['noodle', 'mixed vegetables'], ['garlic', 'mushroom', 'spring onion'], 'mushroom', 15, DIETS_VEGAN, ['stovetop'], 'Quick noodles that make good use of a handful of mixed vegetables.', ['Cook the noodles according to the packet.', 'Stir-fry the vegetables until tender.', 'Add the noodles, season and toss well.']),
  recipe('oven-vegetable-frittata', 'Oven vegetable frittata', ['egg', 'mixed vegetables'], ['potato', 'cheese', 'spinach'], 'cheese', 30, DIETS_VEGETARIAN, ['oven'], 'A flexible baked frittata for eggs and vegetables that need using.', ['Cook firm vegetables briefly if needed.', 'Add to a baking dish and pour over beaten eggs.', 'Bake until fully set in the centre.']),
  recipe('microwave-chickpea-tomato', 'Microwave chickpea tomato bowl', ['chickpea', 'tomato'], ['rice', 'spinach', 'yogurt'], 'spinach', 15, DIETS_VEGAN, ['microwave'], 'A quick, warm chickpea and tomato bowl with room for greens.', ['Combine chickpeas and tomato in a microwave-safe bowl.', 'Cover loosely and heat in short bursts until piping hot.', 'Stir in any suitable greens and season.']),
  recipe('air-fryer-vegetable-chickpeas', 'Air-fryer vegetables and chickpeas', ['chickpea', 'mixed vegetables'], ['potato', 'garlic', 'lemon'], 'lemon', 30, DIETS_VEGAN, ['air_fryer'], 'Crisp-edged vegetables and chickpeas from one basket.', ['Dry the chickpeas and cut the vegetables evenly.', 'Season and air-fry in a roomy basket, shaking halfway.', 'Cook until tender and crisp at the edges.']),
  recipe('bread-egg-skillet', 'Egg and bread supper skillet', ['egg', 'bread', 'tomato'], ['onion', 'spinach'], 'spinach', 15, DIETS_VEGETARIAN, ['stovetop'], 'Toasty bread, tomato and eggs cooked together in a quick skillet.', ['Toast torn bread in a wide pan.', 'Add tomato and any greens, then make spaces for the eggs.', 'Cook until the eggs are fully set to your liking.']),
  recipe('microwave-beans-on-toast', 'Microwave beans on toast', ['bean', 'bread'], ['tomato', 'cheese'], 'tomato', 15, DIETS_VEGAN, ['microwave'], 'A dependable plate of hot beans and crisp toast.', ['Toast the bread separately.', 'Heat the beans in a microwave-safe bowl until piping hot.', 'Spoon over the toast and add any suitable toppings.']),
  recipe('flexible-pantry-bowl', 'Flexible pantry supper bowl', [], [], 'lemon', 15, DIETS_VEGAN, ['any'], 'A fallback format that turns three ingredients into a simple, carefully cooked bowl.', ['Prepare each ingredient in the way that suits it best.', 'Cook raw ingredients fully and combine only when everything is safe to eat.', 'Season, add lemon if available and serve.'], true),
  recipe('flexible-fridge-plate', 'Fridge-clear dinner plate', [], [], 'herbs', 20, DIETS_VEGAN, ['any'], 'A flexible plate for using a small mix of ingredients without pretending they are a perfect recipe match.', ['Group ingredients by the cooking time they need.', 'Cook each component safely, keeping raw and ready-to-eat foods separate.', 'Bring the cooked components together and finish with herbs if available.'], true),
  recipe('flexible-chopped-dinner', 'Flexible chopped dinner', [], [], 'yogurt', 20, DIETS_VEGAN, ['any'], 'A practical fallback that keeps the ingredients visible and the method simple.', ['Chop ingredients into suitable, even pieces.', 'Cook each ingredient with the selected appliance until safely done.', 'Combine, season and add yogurt only if it suits the dish and your diet.'], true)
]);

let hasTrackedPageView = false;

function archiveWaitlistEmail(email) {
  const backup = new FormData();
  backup.append('email', email);
  backup.append('_subject', 'Let Them Cook waitlist signup');
  backup.append('source', 'website-waitlist');
  backup.append('referral_tool', 'LaunchList');

  if (typeof navigator.sendBeacon === 'function') {
    navigator.sendBeacon(WAITLIST_EMAIL_ARCHIVE_ENDPOINT, backup);
  }
}

function readStorage(storage, key) {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(storage, key, value) {
  try {
    storage.setItem(key, value);
  } catch {
    // Storage may be unavailable in private or hardened browsing modes.
  }
}

function removeStorage(storage, key) {
  try {
    storage.removeItem(key);
  } catch {
    // The experience does not depend on storage.
  }
}

function getAnalyticsConsent() {
  const consent = readStorage(window.localStorage, ANALYTICS_CONSENT_KEY);
  return consent === 'granted' || consent === 'denied' ? consent : 'unset';
}

function hasAnalyticsConsent() {
  return getAnalyticsConsent() === 'granted';
}

function hasConfiguredAnalytics() {
  const measurementId = window.LTC_CONFIG?.ga4MeasurementId;
  return typeof measurementId === 'string' && /^G-[A-Z0-9]+$/.test(measurementId);
}

function trackEvent(eventName, parameters = {}) {
  if (!hasAnalyticsConsent() || !hasConfiguredAnalytics()) return false;
  if (typeof window.gtag !== 'function') return false;

  const allowedParameters = EVENT_PARAMETER_ALLOWLIST[eventName];
  if (!allowedParameters) return false;

  const safeParameters = {
    surface: LTC_ANALYTICS_SURFACE,
    page_path: window.location.pathname
  };

  allowedParameters.forEach((key) => {
    const value = parameters[key];
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      safeParameters[key] = value;
    }
  });

  window.gtag('event', eventName, safeParameters);

  if (window.LTC_CONFIG?.analyticsDebug) {
    console.info('[LTC analytics]', eventName, safeParameters);
  }

  return true;
}

function trackPageView() {
  if (hasTrackedPageView || !hasAnalyticsConsent() || !hasConfiguredAnalytics()) return false;
  if (typeof window.gtag !== 'function') return false;

  window.gtag('event', 'page_view', {
    page_title: document.title,
    page_location: window.location.href,
    page_path: window.location.pathname,
    debug_mode: Boolean(window.LTC_CONFIG?.analyticsDebug)
  });
  hasTrackedPageView = true;
  return true;
}

function updateGoogleConsent(consent) {
  if (typeof window.gtag !== 'function') return;

  window.gtag('consent', 'update', {
    analytics_storage: consent === 'granted' ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
}

function setAnalyticsConsent(consent) {
  writeStorage(window.localStorage, ANALYTICS_CONSENT_KEY, consent);
  updateGoogleConsent(consent);
  window.dispatchEvent(new CustomEvent('ltc:analytics-consent-changed', { detail: { consent } }));
}

function initAnalyticsConsent() {
  const consent = getAnalyticsConsent();
  if (consent !== 'unset') updateGoogleConsent(consent);
  return consent;
}

function initAnalyticsConsentControls() {
  const banner = document.getElementById('analytics-consent');
  const acceptButton = document.getElementById('analytics-consent-accept');
  const declineButton = document.getElementById('analytics-consent-decline');
  if (!banner || !acceptButton || !declineButton) return;

  banner.hidden = getAnalyticsConsent() !== 'unset';

  acceptButton.addEventListener('click', () => {
    setAnalyticsConsent('granted');
    banner.hidden = true;
    trackEvent('analytics_consent_updated', { consent_state: 'granted' });
    trackPageView();
  });

  declineButton.addEventListener('click', () => {
    setAnalyticsConsent('denied');
    banner.hidden = true;
  });
}

function setLastMeaningfulAction(action) {
  writeStorage(window.sessionStorage, LAST_ACTION_KEY, action);
}

function getLastMeaningfulAction() {
  return readStorage(window.sessionStorage, LAST_ACTION_KEY) || 'unknown';
}

function getViewportType() {
  if (window.matchMedia('(max-width: 599px)').matches) return 'mobile';
  if (window.matchMedia('(max-width: 899px)').matches) return 'tablet';
  return 'desktop';
}

function initMiniToolViewTracking() {
  const tool = document.getElementById('dinner-finder');
  if (!tool || typeof IntersectionObserver !== 'function') return;

  let hasTracked = false;
  let isHalfVisible = false;

  const recordView = () => {
    if (hasTracked || !isHalfVisible) return;
    hasTracked = trackEvent('mini_tool_viewed', { viewport_type: getViewportType() });
    if (hasTracked) observer.disconnect();
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      isHalfVisible = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.5);
      recordView();
    },
    { threshold: 0.5 }
  );

  observer.observe(tool);
  window.addEventListener('ltc:analytics-consent-changed', recordView);
}

function normaliseIngredient(value) {
  const cleaned = String(value)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');

  return INGREDIENT_ALIASES[cleaned] || cleaned;
}

function parseIngredients(value) {
  const entries = Array.isArray(value) ? value : String(value).split(/,|\n/);
  return [
    ...new Set(
      entries
        .map(normaliseIngredient)
        .filter((ingredient) => ingredient && /[a-z0-9]/i.test(ingredient))
    )
  ].slice(0, 12);
}

function formatIngredient(ingredient) {
  return ingredient.replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatDishNameIngredient(ingredient) {
  const formatted = formatIngredient(ingredient);
  return formatted.length > 24 ? `${formatted.slice(0, 21)}...` : formatted;
}

function getFlexibleRecipeName(recipeItem, input) {
  if (!recipeItem.flexible) return recipeItem.name;

  const prioritisedIngredients = input.mustUse
    ? [input.mustUse, ...input.ingredients.filter((ingredient) => ingredient !== input.mustUse)]
    : input.ingredients;
  const offsets = {
    'flexible-pantry-bowl': 0,
    'flexible-fridge-plate': 1,
    'flexible-chopped-dinner': 2
  };
  const offset = offsets[recipeItem.id] || 0;
  const rotatedIngredients = [
    ...prioritisedIngredients.slice(offset),
    ...prioritisedIngredients.slice(0, offset)
  ];
  const ingredientNames = rotatedIngredients.slice(0, 2).map(formatDishNameIngredient);
  const ingredientPhrase = ingredientNames.join(' and ');

  if (recipeItem.id === 'flexible-fridge-plate') return `${ingredientPhrase} fridge-clear plate`;
  if (recipeItem.id === 'flexible-chopped-dinner') return `Chopped ${ingredientPhrase} skillet`;
  return `${ingredientPhrase} pantry bowl`;
}

function getDisplayRecipe(recipeItem, input) {
  if (!recipeItem.flexible) return recipeItem;
  return { ...recipeItem, name: getFlexibleRecipeName(recipeItem, input) };
}

function normaliseDiet(value) {
  return value === 'vegetarian' || value === 'vegan' ? value : 'no_preference';
}

function normaliseAppliance(value) {
  const appliances = ['stovetop', 'oven', 'air_fryer', 'microwave'];
  const normalised = String(value).replace('-', '_');
  return appliances.includes(normalised) ? normalised : 'any';
}

function recipeFitsAppliance(recipeItem, appliance) {
  return appliance === 'any' || recipeItem.appliances.includes('any') || recipeItem.appliances.includes(appliance);
}

function analyseRecipe(recipeItem, input) {
  const owned = new Set(input.ingredients);
  const matchedRequired = recipeItem.flexible
    ? input.ingredients.slice(0, 3)
    : recipeItem.ingredients.filter((ingredient) => owned.has(ingredient));
  const missingRequired = recipeItem.flexible
    ? []
    : recipeItem.ingredients.filter((ingredient) => !owned.has(ingredient));
  const optionalOwned = recipeItem.optional.filter((ingredient) => owned.has(ingredient));
  const recipeIngredientSet = new Set([...recipeItem.ingredients, ...recipeItem.optional]);
  const containsMustUse = Boolean(
    input.mustUse && (recipeItem.flexible || recipeIngredientSet.has(input.mustUse))
  );
  const perishableMatch = input.ingredients.find(
    (ingredient) => PERISHABLE_INGREDIENTS.includes(ingredient) && (recipeItem.flexible || recipeIngredientSet.has(ingredient))
  );
  const fitsTime = recipeItem.minutes <= input.timeLimit;
  const upgradeMissing = recipeItem.upgrade && !owned.has(recipeItem.upgrade) ? recipeItem.upgrade : null;

  let score = matchedRequired.length * 8 + optionalOwned.length * 2;
  if (containsMustUse) score += 12;
  if (missingRequired.length === 0) score += 10;
  if (missingRequired.length === 1) score += 3;
  score -= missingRequired.length * 10;
  score += 8;
  score += 5;
  score += fitsTime ? 5 : -8;
  if (matchedRequired.length + optionalOwned.length >= 3) score += 4;
  if (recipeItem.flexible) score -= 25;

  return {
    recipe: recipeItem,
    matchedRequired,
    missingRequired,
    optionalOwned,
    containsMustUse,
    perishableMatch: perishableMatch || null,
    upgradeMissing,
    fitsTime,
    score
  };
}

function sortCandidates(candidates) {
  return [...candidates].sort((left, right) => {
    if (right.score !== left.score) return right.score - left.score;
    if (left.missingRequired.length !== right.missingRequired.length) {
      return left.missingRequired.length - right.missingRequired.length;
    }
    if (left.recipe.minutes !== right.recipe.minutes) return left.recipe.minutes - right.recipe.minutes;
    return left.recipe.id.localeCompare(right.recipe.id);
  });
}

function chooseCandidate(candidates, usedIds, preferredFilter) {
  const unused = candidates.filter((candidate) => !usedIds.has(candidate.recipe.id));
  const preferred = sortCandidates(unused.filter(preferredFilter));
  const choice = preferred[0] || sortCandidates(unused)[0] || null;
  if (choice) usedIds.add(choice.recipe.id);
  return { choice, usedFallback: preferred.length === 0 || Boolean(choice?.recipe.flexible) };
}

function getUpgradeItems(candidate) {
  if (!candidate) return [];
  if (candidate.missingRequired.length === 1) return candidate.missingRequired;
  if (candidate.missingRequired.length === 0 && candidate.upgradeMissing) return [candidate.upgradeMissing];
  return [];
}

function generateCuratedDinnerResults(input) {
  const candidates = DINNER_RECIPES
    .filter((recipeItem) => recipeItem.diets.includes(input.diet))
    .filter((recipeItem) => recipeFitsAppliance(recipeItem, input.appliance))
    .map((recipeItem) => analyseRecipe(recipeItem, input))
    .filter((candidate) => candidate.fitsTime);

  if (!candidates.length) return [];

  const usedIds = new Set();
  const makeNow = chooseCandidate(
    candidates,
    usedIds,
    (candidate) => candidate.missingRequired.length === 0
  );

  const rescueFirst = chooseCandidate(
    candidates,
    usedIds,
    (candidate) => {
      if (input.mustUse) return candidate.containsMustUse && candidate.missingRequired.length === 0;
      return Boolean(candidate.perishableMatch) && candidate.missingRequired.length === 0;
    }
  );

  const oneItemUpgrade = chooseCandidate(
    candidates,
    usedIds,
    (candidate) => getUpgradeItems(candidate).length === 1
  );

  const selections = [
    { ...makeNow, resultType: 'make_now', label: 'Make it now' },
    { ...rescueFirst, resultType: 'rescue_first', label: 'Rescue this first' },
    { ...oneItemUpgrade, resultType: 'one_item_upgrade', label: 'One-item upgrade' }
  ];

  if (selections.some((selection) => !selection.choice)) return [];

  return selections.map((selection, index) => {
    const missingItems = selection.resultType === 'one_item_upgrade'
      ? getUpgradeItems(selection.choice)
      : selection.choice.missingRequired;

    return {
      ...selection.choice,
      recipe: getDisplayRecipe(selection.choice.recipe, input),
      position: index + 1,
      resultType: selection.resultType,
      label: selection.label,
      missingItems,
      fallbackUsed: selection.usedFallback,
      exactMatch: !selection.choice.recipe.flexible && selection.choice.missingRequired.length === 0
    };
  });
}

async function generateDinnerResults(input) {
  return generateCuratedDinnerResults(input);
}

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (typeof text === 'string') element.textContent = text;
  return element;
}

function getResultSublabel(result) {
  if (result.resultType === 'one_item_upgrade') {
    return result.missingItems.length === 1 ? 'One useful extra' : 'Closest flexible upgrade';
  }
  if (result.missingRequired.length === 0) return 'No core ingredients missing';
  return 'Closest flexible match';
}

function getResultReason(result, input) {
  if (result.resultType === 'rescue_first') {
    if (input.mustUse && result.containsMustUse) return 'Uses the ingredient you marked to use first.';
    if (result.perishableMatch) return `Helps use ${formatIngredient(result.perishableMatch)} while it is fresh.`;
    return 'The closest safe format for the ingredients and filters you chose.';
  }

  if (result.resultType === 'one_item_upgrade' && result.missingItems.length === 1) {
    return `Add ${formatIngredient(result.missingItems[0])} to make this option work.`;
  }

  const ownedCount = result.matchedRequired.length + result.optionalOwned.length;
  if (result.missingRequired.length === 0) {
    return `Uses ${ownedCount} ingredient${ownedCount === 1 ? '' : 's'} you already have.`;
  }
  return 'A close match that clearly shows what is still missing.';
}

function getApplianceLabel(result, selectedAppliance) {
  const appliance = selectedAppliance !== 'any'
    ? selectedAppliance
    : result.recipe.appliances.find((item) => item !== 'any') || 'any';
  const labels = {
    any: 'Flexible method',
    stovetop: 'Stovetop',
    oven: 'Oven',
    air_fryer: 'Air fryer',
    microwave: 'Microwave'
  };
  return labels[appliance];
}

function buildDinnerCard(result, input) {
  const article = createElement('article', `dinner-card dinner-card--${result.resultType.replaceAll('_', '-')}`);
  const label = createElement('div', 'dinner-card__label');
  label.append(createElement('span', 'dinner-card__number', String(result.position)));
  const labelCopy = createElement('div');
  labelCopy.append(createElement('strong', '', result.label));
  labelCopy.append(createElement('span', '', getResultSublabel(result)));
  label.append(labelCopy);

  const body = createElement('div', 'dinner-card__body');
  const title = createElement('h3', '', result.recipe.name);
  title.id = `dinner-result-title-${result.position}`;
  article.setAttribute('aria-labelledby', title.id);
  body.append(title);

  const meta = createElement('div', 'dinner-card__meta');
  meta.append(createElement('span', '', `${result.recipe.minutes} min`));
  meta.append(createElement('span', '', getApplianceLabel(result, input.appliance)));
  body.append(meta);
  body.append(createElement('p', 'dinner-card__description', result.recipe.description));
  body.append(createElement('p', 'dinner-card__reason', getResultReason(result, input)));

  if (result.missingItems.length) {
    const missingText = result.resultType === 'one_item_upgrade'
      ? `One-item upgrade: ${formatIngredient(result.missingItems[0])}`
      : `Still needed: ${result.missingItems.map(formatIngredient).join(', ')}`;
    body.append(createElement('p', 'dinner-card__missing', missingText));
  }

  const selectButton = createElement('button', 'dinner-card__select', 'Choose this dinner');
  selectButton.type = 'button';
  selectButton.setAttribute('aria-pressed', 'false');
  selectButton.addEventListener('click', () => {
    if (selectButton.getAttribute('aria-pressed') === 'true') return;
    document.querySelectorAll('.dinner-card__select[aria-pressed="true"]').forEach((button) => {
      button.setAttribute('aria-pressed', 'false');
      button.textContent = 'Choose this dinner';
    });
    selectButton.setAttribute('aria-pressed', 'true');
    selectButton.textContent = 'Dinner chosen';
    trackEvent('dinner_selected', {
      result_position: result.position,
      result_type: result.resultType,
      missing_ingredient_count: result.missingItems.length
    });
    setLastMeaningfulAction('dinner_selected');
  });
  body.append(selectButton);

  const details = createElement('details', 'dinner-card__method');
  details.append(createElement('summary', '', 'Open quick method'));
  const methodList = createElement('ol');
  result.recipe.method.forEach((step) => methodList.append(createElement('li', '', step)));
  details.append(methodList);
  details.addEventListener('toggle', () => {
    if (!details.open) return;
    trackEvent('recipe_method_opened', {
      result_position: result.position,
      result_type: result.resultType
    });
    setLastMeaningfulAction('recipe_method_opened');
  });
  body.append(details);

  article.append(label, body);
  return article;
}

function renderDinnerResults(results, input) {
  const resultsSection = document.getElementById('dinner-results');
  const resultsGrid = document.getElementById('dinner-results-grid');
  if (!resultsSection || !resultsGrid || results.length !== 3) {
    throw new Error('Dinner result container unavailable');
  }

  const fragment = document.createDocumentFragment();
  results.forEach((result) => fragment.append(buildDinnerCard(result, input)));
  resultsGrid.replaceChildren(fragment);
  resultsSection.hidden = false;
  resultsSection.setAttribute('aria-busy', 'false');
}

function showDinnerFinderError(message, input) {
  const error = document.getElementById('ingredients-error');
  if (!error) return;
  error.textContent = message;
  error.hidden = false;
  if (input) input.setAttribute('aria-invalid', 'true');
}

function clearDinnerFinderError(input) {
  const error = document.getElementById('ingredients-error');
  if (error) {
    error.textContent = '';
    error.hidden = true;
  }
  input.removeAttribute('aria-invalid');
}

async function copyShareUrl(url) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(url);
    return;
  }

  const textarea = document.createElement('textarea');
  textarea.value = url;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.append(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

function initDinnerSharing(getResultCount) {
  const shareButton = document.getElementById('share-dinner-results');
  const shareStatus = document.getElementById('share-dinner-status');
  if (!shareButton) return;

  shareButton.addEventListener('click', async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#dinner-finder`;
    const shareData = {
      title: 'Let Them Cook dinner finder',
      text: 'I used Let Them Cook to find three dinners from ingredients I already had.',
      url: shareUrl
    };

    if (shareStatus) shareStatus.textContent = '';

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        trackEvent('share_clicked', { share_method: 'native_share', result_count: getResultCount() });
        setLastMeaningfulAction('share_clicked');
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }

    try {
      await copyShareUrl(shareUrl);
      if (shareStatus) shareStatus.textContent = 'Link copied';
      trackEvent('share_clicked', { share_method: 'copy_link', result_count: getResultCount() });
      setLastMeaningfulAction('share_clicked');
    } catch {
      if (shareStatus) shareStatus.textContent = 'Copy the page address from your browser';
    }
  });
}

function initDinnerFinder() {
  const form = document.getElementById('dinner-finder-form');
  const ingredientInput = document.getElementById('dinner-ingredients');
  const mustUseInput = document.getElementById('dinner-must-use');
  const timeInput = document.getElementById('dinner-time');
  const dietInput = document.getElementById('dinner-diet');
  const applianceInput = document.getElementById('dinner-appliance');
  const resetButton = document.getElementById('dinner-finder-reset');
  const resultsSection = document.getElementById('dinner-results');
  const resultsGrid = document.getElementById('dinner-results-grid');
  if (!form || !(ingredientInput instanceof HTMLTextAreaElement) || !mustUseInput || !timeInput || !dietInput || !applianceInput || !resetButton || !resultsSection || !resultsGrid) return;

  let hasTrackedIngredientsStarted = false;
  let nextInputMethod = 'typing';
  let resultCount = 0;
  const savedDraft = readStorage(window.localStorage, DINNER_DRAFT_KEY);
  if (savedDraft) ingredientInput.value = savedDraft;

  ingredientInput.addEventListener('paste', () => {
    nextInputMethod = 'paste';
  });

  ingredientInput.addEventListener('input', () => {
    clearDinnerFinderError(ingredientInput);
    writeStorage(window.localStorage, DINNER_DRAFT_KEY, ingredientInput.value);
    if (!hasTrackedIngredientsStarted && ingredientInput.value.trim().length >= 2) {
      hasTrackedIngredientsStarted = trackEvent('ingredients_started', { input_method: nextInputMethod });
    }
    nextInputMethod = 'typing';
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearDinnerFinderError(ingredientInput);

    const ingredients = parseIngredients(ingredientInput.value);
    if (ingredients.length < 3) {
      showDinnerFinderError('Add at least three different ingredients so we can find useful dinner options.', ingredientInput);
      trackEvent('generation_failed', { failure_type: 'too_few_ingredients' });
      ingredientInput.focus();
      return;
    }

    const input = {
      ingredients,
      mustUse: normaliseIngredient(mustUseInput.value),
      timeLimit: Number.parseInt(timeInput.value, 10) || 20,
      diet: normaliseDiet(dietInput.value),
      appliance: normaliseAppliance(applianceInput.value)
    };

    trackEvent('ingredients_submitted', {
      ingredient_count: ingredients.length,
      must_use_selected: Boolean(input.mustUse),
      time_limit: input.timeLimit,
      dietary_preference: input.diet,
      appliance: input.appliance
    });

    resultsSection.setAttribute('aria-busy', 'true');
    const submitButton = form.querySelector('.dinner-form__submit');
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Finding dinners...';
    }

    try {
      const results = await generateDinnerResults(input);
      if (results.length !== 3) {
        resultsSection.hidden = true;
        resultsSection.setAttribute('aria-busy', 'false');
        showDinnerFinderError('We could not find a suitable match with those filters. Try a longer cooking time, another appliance, or one more ingredient.', ingredientInput);
        trackEvent('generation_failed', { failure_type: 'no_candidate' });
        return;
      }

      renderDinnerResults(results, input);
      resultCount = results.length;
      resetButton.hidden = false;
      removeStorage(window.localStorage, DINNER_DRAFT_KEY);
      trackEvent('results_generated', {
        result_count: results.length,
        exact_match_count: results.filter((result) => result.exactMatch).length,
        fallback_used: results.some((result) => result.fallbackUsed),
        generation_mode: 'curated_matcher'
      });
      setLastMeaningfulAction('results_generated');
      resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      console.error('Dinner finder rendering failed');
      resultsSection.hidden = true;
      resultsSection.setAttribute('aria-busy', 'false');
      showDinnerFinderError('Something went wrong while preparing your dinner ideas. Your ingredients were not submitted anywhere. Please try again.', ingredientInput);
      trackEvent('generation_failed', { failure_type: 'render_error' });
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = 'Find my three dinners';
      }
    }
  });

  resetButton.addEventListener('click', () => {
    const hadResults = resultCount > 0;
    form.reset();
    clearDinnerFinderError(ingredientInput);
    resultsGrid.replaceChildren();
    resultsSection.hidden = true;
    resultsSection.setAttribute('aria-busy', 'false');
    resetButton.hidden = true;
    resultCount = 0;
    hasTrackedIngredientsStarted = false;
    removeStorage(window.localStorage, DINNER_DRAFT_KEY);
    trackEvent('mini_tool_reset', { had_results: hadResults });
    ingredientInput.focus();
  });

  initDinnerSharing(() => resultCount);
}

function createDinnerIcon(name) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  const path = document.createElementNS(namespace, 'path');
  const paths = {
    cook: 'M6.5 10a4 4 0 0 1 1.3-7.8A4.5 4.5 0 0 1 16.2 3a3.5 3.5 0 0 1 1.3 7v8.5h-11V10Zm0 4h11M9 18.5V14m6 4.5V14',
    save: 'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z'
  };
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', paths[name]);
  svg.append(path);
  return svg;
}

function getVisualResultImage(resultType) {
  return DINNER_RESULT_IMAGES[resultType] || DINNER_RESULT_IMAGES.make_now;
}

function buildVisualDinnerPicture(result) {
  const image = getVisualResultImage(result.resultType);
  const picture = createElement('picture', 'dinner-card__image');
  const avif = document.createElement('source');
  const webp = document.createElement('source');
  const fallback = document.createElement('img');
  avif.srcset = image.avif;
  avif.type = 'image/avif';
  webp.srcset = image.webp;
  webp.type = 'image/webp';
  fallback.src = image.jpg;
  fallback.alt = '';
  fallback.width = 768;
  fallback.height = 576;
  fallback.loading = 'lazy';
  picture.append(avif, webp, fallback);
  return picture;
}

let visualSavedRecipeIds = new Set();

function readVisualSavedRecipeIds() {
  const stored = readStorage(window.localStorage, SAVED_RECIPES_KEY);
  if (!stored) return new Set();
  try {
    const values = JSON.parse(stored);
    return new Set(Array.isArray(values) ? values.filter((value) => typeof value === 'string') : []);
  } catch {
    return new Set();
  }
}

function updateVisualSaveButton(button, recipeItem) {
  const saved = visualSavedRecipeIds.has(recipeItem.id);
  const label = button.querySelector('span');
  button.setAttribute('aria-pressed', saved ? 'true' : 'false');
  button.setAttribute('aria-label', (saved ? 'Remove ' : 'Save ') + recipeItem.name);
  button.title = (saved ? 'Remove ' : 'Save ') + recipeItem.name;
  if (label) label.textContent = saved ? 'Saved' : 'Save';
}

function toggleVisualSavedRecipe(recipeItem, button) {
  if (visualSavedRecipeIds.has(recipeItem.id)) visualSavedRecipeIds.delete(recipeItem.id);
  else visualSavedRecipeIds.add(recipeItem.id);
  writeStorage(window.localStorage, SAVED_RECIPES_KEY, JSON.stringify([...visualSavedRecipeIds]));
  updateVisualSaveButton(button, recipeItem);
}

function getVisualRescueIngredient(result, input) {
  return input.mustUse || result.perishableMatch || result.matchedRequired[0] || input.ingredients[0] || '';
}

function getVisualResultSublabel(result, input) {
  if (result.resultType === 'make_now') return 'No shopping needed';
  if (result.resultType === 'rescue_first') {
    const ingredient = getVisualRescueIngredient(result, input);
    return ingredient ? 'Use ' + formatIngredient(ingredient) + ' before it goes bad' : 'Prioritise one ingredient';
  }
  return result.missingItems.length === 1 ? 'Add 1 ingredient' : 'Closest flexible upgrade';
}

function getVisualResultStatus(result, input) {
  if (result.resultType === 'make_now') return 'Uses what you have';
  if (result.resultType === 'rescue_first') {
    const ingredient = getVisualRescueIngredient(result, input);
    return ingredient ? 'Use ' + formatIngredient(ingredient) + ' first' : 'Use something fresh first';
  }
  return result.missingItems.length === 1
    ? 'Add ' + formatIngredient(result.missingItems[0])
    : 'Closest match';
}

function buildVisualDinnerCard(result, input) {
  const typeClass = result.resultType.replaceAll('_', '-');
  const article = createElement('article', 'dinner-card dinner-card--' + typeClass);
  const label = createElement('div', 'dinner-card__label');
  const labelCopy = createElement('div');
  article.dataset.resultType = typeClass;
  label.append(createElement('span', 'dinner-card__number', String(result.position)));
  labelCopy.append(createElement('strong', '', result.label));
  labelCopy.append(createElement('span', '', getVisualResultSublabel(result, input)));
  label.append(labelCopy);

  const body = createElement('div', 'dinner-card__body');
  const title = createElement('h3', '', result.recipe.name);
  title.id = 'dinner-result-title-' + result.position;
  article.setAttribute('aria-labelledby', title.id);

  const meta = createElement('div', 'dinner-card__meta');
  meta.append(createElement('span', '', result.recipe.minutes + ' min'));
  meta.append(createElement('span', '', result.recipe.servings + ' servings'));
  body.append(title, meta);
  body.append(createElement('p', 'dinner-card__description', result.recipe.description));
  if (result.fallbackUsed) {
    body.append(createElement('p', 'dinner-card__reason', 'Closest match with the ingredients entered.'));
  }
  body.append(createElement('p', 'dinner-card__status', getVisualResultStatus(result, input)));

  const actions = createElement('div', 'dinner-card__actions');
  const cookButton = createElement('button', 'dinner-card__cook');
  const cookLabel = createElement('span', '', 'Cook this');
  cookButton.type = 'button';
  cookButton.setAttribute('aria-expanded', 'false');
  cookButton.append(createDinnerIcon('cook'), cookLabel);

  const saveButton = createElement('button', 'dinner-card__save');
  saveButton.type = 'button';
  saveButton.append(createDinnerIcon('save'), createElement('span', '', 'Save'));
  updateVisualSaveButton(saveButton, result.recipe);
  saveButton.addEventListener('click', () => toggleVisualSavedRecipe(result.recipe, saveButton));

  const method = createElement('div', 'dinner-card__method');
  method.id = 'dinner-method-' + result.position;
  method.hidden = true;
  method.append(createElement('h4', '', 'Quick method'));
  const methodList = createElement('ol');
  result.recipe.method.forEach((step) => methodList.append(createElement('li', '', step)));
  method.append(methodList);
  cookButton.setAttribute('aria-controls', method.id);
  cookButton.addEventListener('click', () => {
    const expanded = cookButton.getAttribute('aria-expanded') !== 'true';
    cookButton.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    cookLabel.textContent = expanded ? 'Hide method' : 'Cook this';
    method.hidden = !expanded;
    if (!expanded) return;
    trackEvent('dinner_selected', {
      result_position: result.position,
      result_type: result.resultType,
      missing_ingredient_count: result.missingItems.length
    });
    trackEvent('recipe_method_opened', {
      result_position: result.position,
      result_type: result.resultType
    });
    setLastMeaningfulAction('dinner_selected');
  });

  actions.append(cookButton, saveButton);
  body.append(actions, method);
  article.append(label, buildVisualDinnerPicture(result), body);
  return article;
}

function updateVisualVotingPreview(results) {
  const choices = document.getElementById('dinner-vote-choices');
  if (!choices) return;
  choices.replaceChildren();
  results.forEach((result) => {
    const choice = createElement('div');
    const image = document.createElement('img');
    const radio = createElement('i');
    image.src = getVisualResultImage(result.resultType).jpg;
    image.alt = '';
    image.width = 96;
    image.height = 72;
    radio.setAttribute('aria-hidden', 'true');
    choice.append(image, createElement('span', '', result.recipe.name), radio);
    choices.append(choice);
  });
}

function setVisualSharingEnabled(enabled) {
  document.querySelectorAll('[data-dinner-share]').forEach((button) => {
    if (button instanceof HTMLButtonElement) button.disabled = !enabled;
  });
}

function renderVisualDinnerResults(results, input) {
  const resultsGrid = document.getElementById('dinner-results-grid');
  const resultsContext = document.getElementById('dinner-results-context');
  const resultsCta = document.getElementById('dinner-results-cta');
  const resultsSection = document.getElementById('dinner-results');
  if (!resultsGrid || !resultsSection) return;
  resultsGrid.replaceChildren(...results.map((result) => buildVisualDinnerCard(result, input)));
  if (resultsContext) resultsContext.textContent = 'Made from your kitchen';
  if (resultsCta) resultsCta.hidden = false;
  updateVisualVotingPreview(results);
  setVisualSharingEnabled(true);
  resultsSection.setAttribute('aria-busy', 'false');
}

function showVisualDinnerFinderError(message, input) {
  const error = document.getElementById('dinner-ingredients-error');
  const group = document.getElementById('dinner-chip-input');
  if (error) {
    error.textContent = message;
    error.hidden = false;
  }
  if (group) group.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-invalid', 'true');
}

function clearVisualDinnerFinderError(input) {
  const error = document.getElementById('dinner-ingredients-error');
  const group = document.getElementById('dinner-chip-input');
  if (error) {
    error.textContent = '';
    error.hidden = true;
  }
  if (group) group.removeAttribute('aria-invalid');
  input.removeAttribute('aria-invalid');
}

function updateVisualMustUseOptions(state) {
  const mustUse = document.getElementById('dinner-must-use');
  if (!(mustUse instanceof HTMLSelectElement)) return;
  const selected = state.ingredients.includes(mustUse.value) ? mustUse.value : '';
  mustUse.replaceChildren(new Option('Choose an ingredient', ''));
  state.ingredients.forEach((ingredient) => {
    mustUse.append(new Option(formatIngredient(ingredient), ingredient));
  });
  mustUse.value = selected;
}

function syncVisualIngredientState(state) {
  const hiddenInput = document.getElementById('dinner-ingredients');
  if (hiddenInput instanceof HTMLInputElement) hiddenInput.value = state.ingredients.join(',');
  updateVisualMustUseOptions(state);
}

function removeVisualIngredientChip(state, ingredient, focusInput) {
  const index = state.ingredients.indexOf(ingredient);
  if (index === -1) return;
  state.ingredients.splice(index, 1);
  renderVisualIngredientChips(state);
  if (focusInput !== false) state.input.focus();
}

function renderVisualIngredientChips(state) {
  state.chips.replaceChildren();
  state.ingredients.forEach((ingredient) => {
    const chip = createElement('span', 'dinner-chip');
    const removeButton = createElement('button', 'dinner-chip__remove', '\u00d7');
    removeButton.type = 'button';
    removeButton.setAttribute('aria-label', 'Remove ' + formatIngredient(ingredient));
    removeButton.dataset.ingredient = ingredient;
    removeButton.addEventListener('click', () => removeVisualIngredientChip(state, ingredient));
    removeButton.addEventListener('keydown', (event) => {
      if (event.key !== 'Delete') return;
      event.preventDefault();
      const nextIngredient = state.ingredients[state.ingredients.indexOf(ingredient) + 1];
      const previousIngredient = state.ingredients[state.ingredients.indexOf(ingredient) - 1];
      removeVisualIngredientChip(state, ingredient, false);
      const nextButton = state.chips.querySelector('[data-ingredient="' + (nextIngredient || previousIngredient || '') + '"]');
      if (nextButton instanceof HTMLButtonElement) nextButton.focus();
      else state.input.focus();
    });
    chip.append(createElement('span', '', formatIngredient(ingredient)), removeButton);
    state.chips.append(chip);
  });
  syncVisualIngredientState(state);
}

function addVisualIngredientChips(state, values, inputMethod) {
  const additions = parseIngredients(values);
  let added = false;
  additions.forEach((ingredient) => {
    if (state.ingredients.length >= 12 || state.ingredients.includes(ingredient)) return;
    state.ingredients.push(ingredient);
    added = true;
  });
  if (added) {
    renderVisualIngredientChips(state);
    clearVisualDinnerFinderError(state.input);
    if (!state.hasTrackedStart) {
      state.hasTrackedStart = trackEvent('ingredients_started', {
        input_method: inputMethod || 'typing'
      });
    }
  }
  return added;
}

function commitVisualIngredientInput(state, inputMethod) {
  const value = state.input.value;
  if (!value.trim()) return false;
  const added = addVisualIngredientChips(state, value, inputMethod);
  state.input.value = '';
  return added;
}

function initVisualIngredientChips(state) {
  state.input.addEventListener('keydown', (event) => {
    if ((event.key === 'Enter' || event.key === ',') && state.input.value.trim()) {
      event.preventDefault();
      commitVisualIngredientInput(state, 'typing');
      return;
    }
    if (event.key === 'Backspace' && !state.input.value && state.ingredients.length) {
      event.preventDefault();
      removeVisualIngredientChip(state, state.ingredients[state.ingredients.length - 1]);
    }
  });
  state.input.addEventListener('input', () => {
    clearVisualDinnerFinderError(state.input);
    if (!state.input.value.includes(',')) return;
    commitVisualIngredientInput(state, 'typing');
  });
  state.input.addEventListener('paste', (event) => {
    const pasted = event.clipboardData && event.clipboardData.getData('text');
    if (!pasted || !/[,\n]/.test(pasted)) return;
    event.preventDefault();
    addVisualIngredientChips(state, pasted, 'paste');
    state.input.value = '';
  });
  state.input.addEventListener('blur', () => commitVisualIngredientInput(state, 'typing'));
  state.chipGroup.addEventListener('click', (event) => {
    if (event.target === state.chipGroup || event.target === state.chips) state.input.focus();
  });
}

async function shareVisualDinnerResults(method, resultCount, status) {
  const shareText = 'I used Let Them Cook to find three dinners from ingredients I already had. Help me choose one.';
  const shareData = {
    title: 'Let Them Cook dinner finder',
    text: shareText,
    url: DINNER_SHARE_URL
  };
  if (status) status.textContent = '';

  if (method === 'whatsapp') {
    window.open('https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + DINNER_SHARE_URL), '_blank', 'noopener,noreferrer');
    trackEvent('share_clicked', { share_method: 'whatsapp', result_count: resultCount });
    setLastMeaningfulAction('share_clicked');
    return;
  }

  if ((method === 'native' || method === 'more') && typeof navigator.share === 'function') {
    try {
      await navigator.share(shareData);
      trackEvent('share_clicked', { share_method: 'native_share', result_count: resultCount });
      setLastMeaningfulAction('share_clicked');
      return;
    } catch (error) {
      if (error && error.name === 'AbortError') return;
    }
  }

  try {
    await copyShareUrl(DINNER_SHARE_URL);
    if (status) status.textContent = 'Link copied';
    trackEvent('share_clicked', { share_method: 'copy_link', result_count: resultCount });
    setLastMeaningfulAction('share_clicked');
  } catch {
    if (status) status.textContent = 'Copy the page address from your browser';
  }
}

function initVisualDinnerSharing(getResultCount) {
  const status = document.getElementById('share-dinner-status');
  document.querySelectorAll('[data-dinner-share]').forEach((button) => {
    button.addEventListener('click', () => {
      const method = button.getAttribute('data-dinner-share') || 'copy';
      shareVisualDinnerResults(method, getResultCount(), status);
    });
  });
}

function initVisualDinnerFinder() {
  const form = document.getElementById('dinner-finder-form');
  const input = document.getElementById('dinner-ingredient-input');
  const chips = document.getElementById('dinner-ingredient-chips');
  const chipGroup = document.getElementById('dinner-chip-input');
  const mustUseInput = document.getElementById('dinner-must-use');
  const timeInput = document.getElementById('dinner-time');
  const dietInput = document.getElementById('dinner-diet');
  const applianceInput = document.getElementById('dinner-appliance');
  const resetButton = document.getElementById('dinner-finder-reset');
  const resultsSection = document.getElementById('dinner-results');
  const resultsGrid = document.getElementById('dinner-results-grid');
  const resultsContext = document.getElementById('dinner-results-context');
  const resultsCta = document.getElementById('dinner-results-cta');
  const votingChoices = document.getElementById('dinner-vote-choices');
  if (
    !(form instanceof HTMLFormElement) ||
    !(input instanceof HTMLInputElement) ||
    !chips ||
    !chipGroup ||
    !(mustUseInput instanceof HTMLSelectElement) ||
    !(timeInput instanceof HTMLSelectElement) ||
    !(dietInput instanceof HTMLSelectElement) ||
    !(applianceInput instanceof HTMLSelectElement) ||
    !(resetButton instanceof HTMLButtonElement) ||
    !resultsSection ||
    !resultsGrid
  ) return;

  const initialResultsMarkup = resultsGrid.innerHTML;
  const initialVotingMarkup = votingChoices ? votingChoices.innerHTML : '';
  const state = {
    input,
    chips,
    chipGroup,
    ingredients: [],
    hasTrackedStart: false
  };
  let resultCount = 0;

  visualSavedRecipeIds = readVisualSavedRecipeIds();
  renderVisualIngredientChips(state);
  initVisualIngredientChips(state);
  initVisualDinnerSharing(() => resultCount);
  setVisualSharingEnabled(false);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    commitVisualIngredientInput(state, 'typing');
    clearVisualDinnerFinderError(input);

    if (state.ingredients.length < 3) {
      showVisualDinnerFinderError('Add at least three different ingredients so we can find useful dinner options.', input);
      trackEvent('generation_failed', { failure_type: 'too_few_ingredients' });
      input.focus();
      return;
    }

    const dinnerInput = {
      ingredients: [...state.ingredients],
      mustUse: normaliseIngredient(mustUseInput.value),
      timeLimit: Number.parseInt(timeInput.value, 10) || 20,
      diet: normaliseDiet(dietInput.value),
      appliance: normaliseAppliance(applianceInput.value)
    };

    trackEvent('ingredients_submitted', {
      ingredient_count: dinnerInput.ingredients.length,
      must_use_selected: Boolean(dinnerInput.mustUse),
      time_limit: dinnerInput.timeLimit,
      dietary_preference: dinnerInput.diet,
      appliance: dinnerInput.appliance
    });

    resultsSection.setAttribute('aria-busy', 'true');
    const submitButton = form.querySelector('.dinner-form__submit');
    const submitLabel = submitButton && submitButton.querySelector('span');
    if (submitButton instanceof HTMLButtonElement) submitButton.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Finding three useful dinners...';

    try {
      const results = await generateDinnerResults(dinnerInput);
      if (results.length !== 3) {
        resultsSection.setAttribute('aria-busy', 'false');
        showVisualDinnerFinderError('We could not find a suitable match with those filters. Try a longer cooking time, another appliance, or one more ingredient.', input);
        trackEvent('generation_failed', { failure_type: 'no_candidate' });
        return;
      }

      renderVisualDinnerResults(results, dinnerInput);
      resultCount = results.length;
      resetButton.hidden = false;
      removeStorage(window.localStorage, DINNER_DRAFT_KEY);
      trackEvent('results_generated', {
        result_count: results.length,
        exact_match_count: results.filter((result) => result.exactMatch).length,
        fallback_used: results.some((result) => result.fallbackUsed),
        generation_mode: 'curated_matcher'
      });
      setLastMeaningfulAction('results_generated');
      if (window.matchMedia('(max-width: 899px)').matches) {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch {
      console.error('Dinner finder rendering failed');
      resultsSection.setAttribute('aria-busy', 'false');
      showVisualDinnerFinderError('Something went wrong while preparing your dinner ideas. Your ingredients were not submitted anywhere. Please try again.', input);
      trackEvent('generation_failed', { failure_type: 'render_error' });
    } finally {
      if (submitButton instanceof HTMLButtonElement) submitButton.disabled = false;
      if (submitLabel) submitLabel.textContent = 'Find my 3 dinners';
    }
  });

  resetButton.addEventListener('click', () => {
    const hadResults = resultCount > 0;
    form.reset();
    state.ingredients = [];
    state.hasTrackedStart = false;
    input.value = '';
    renderVisualIngredientChips(state);
    clearVisualDinnerFinderError(input);
    resultsGrid.innerHTML = initialResultsMarkup;
    if (resultsContext) resultsContext.textContent = 'Examples';
    if (votingChoices) votingChoices.innerHTML = initialVotingMarkup;
    if (resultsCta) resultsCta.hidden = true;
    resultsSection.setAttribute('aria-busy', 'false');
    resetButton.hidden = true;
    resultCount = 0;
    setVisualSharingEnabled(false);
    const shareStatus = document.getElementById('share-dinner-status');
    if (shareStatus) shareStatus.textContent = '';
    removeStorage(window.localStorage, DINNER_DRAFT_KEY);
    trackEvent('mini_tool_reset', { had_results: hadResults });
    input.focus();
  });
}

function initWaitlistTracking() {
  document.querySelectorAll('[data-track-waitlist]').forEach((element) => {
    element.addEventListener('click', () => {
      trackEvent('waitlist_clicked', {
        placement: element.getAttribute('data-track-waitlist') || 'unknown',
        previous_action: getLastMeaningfulAction()
      });
    });
  });

  const waitlistForm = document.getElementById('waitlist-form');
  if (!waitlistForm) return;

  let hasTrackedSubmission = false;
  waitlistForm.addEventListener('submit', () => {
    const emailInput = waitlistForm.querySelector('[name="email"]');
    const email = emailInput instanceof HTMLInputElement ? emailInput.value.trim() : '';
    if (email) archiveWaitlistEmail(email);

    if (!hasTrackedSubmission && email && waitlistForm.checkValidity()) {
      hasTrackedSubmission = trackEvent('waitlist_submitted', {
        placement: 'homepage_waitlist',
        previous_action: getLastMeaningfulAction()
      });
    }
    // Native POST to LaunchList opens the thank-you page (rank + referral link) in a new tab.
  });
}

function initMotion() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced) {
    document.querySelectorAll('.reveal-on-load, .reveal').forEach((el) => {
      el.classList.add('is-visible');
    });
    return;
  }

  document.querySelectorAll('.reveal-on-load').forEach((el, index) => {
    window.setTimeout(() => el.classList.add('is-visible'), 60 + index * 90);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
}

function initExistingNavigation() {
  const yearSpan = document.getElementById('current-year');
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  const toggle = document.querySelector('.nav-toggle');
  const panel = document.querySelector('.nav__panel');
  if (toggle && panel) {
    toggle.addEventListener('click', () => {
      const open = panel.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    panel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        panel.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.addEventListener('gesturestart', (event) => {
    event.preventDefault();
  }, { passive: false });
}

function initVideoPreviews() {
  document.querySelectorAll('.flow-row__visual').forEach((visual) => {
    const video = visual.querySelector('video');
    if (!video) return;

    const playVideo = () => {
      video.play().catch(() => {});
    };

    const pauseVideo = () => {
      video.pause();
      video.currentTime = 0;
    };

    visual.addEventListener('mouseenter', playVideo);
    visual.addEventListener('mouseleave', pauseVideo);
    visual.addEventListener('focusin', playVideo);
    visual.addEventListener('focusout', pauseVideo);
  });
}

function initRssCopy() {
  const copyRssBtn = document.getElementById('copy-rss-url');
  if (!copyRssBtn) return;

  copyRssBtn.addEventListener('click', async () => {
    const feedUrl = copyRssBtn.getAttribute('data-rss-url');
    const status = document.getElementById('rss-copy-status');
    if (!feedUrl) return;

    try {
      await navigator.clipboard.writeText(feedUrl);
      if (status) {
        status.classList.add('is-copied');
        const label = status.querySelector('.blog-subscribe-url__label');
        if (label) label.textContent = 'Copied to clipboard';
      }
      copyRssBtn.textContent = 'Copied!';
      window.setTimeout(() => {
        copyRssBtn.textContent = 'Copy feed URL';
        if (status) {
          status.classList.remove('is-copied');
          const label = status.querySelector('.blog-subscribe-url__label');
          if (label) label.textContent = 'Feed URL';
        }
      }, 2200);
    } catch {
      copyRssBtn.textContent = 'Select and copy URL below';
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initMotion();

  const consent = initAnalyticsConsent();
  initAnalyticsConsentControls();
  if (consent === 'granted') trackPageView();

  initMiniToolViewTracking();
  initVisualDinnerFinder();
  initWaitlistTracking();
  initExistingNavigation();
  initVideoPreviews();
  initRssCopy();
});
