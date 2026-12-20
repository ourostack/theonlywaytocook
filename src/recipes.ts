// Recipe data in Spoonjoy's shape: steps own their ingredients, and a step can
// use the outputs of earlier steps. `{word}` in a step's text marks a mention
// of one of that step's ingredients, in order.

export type Tex =
  | 'rice' | 'paste' | 'liquid' | 'powder' | 'mince' | 'strips' | 'leaves'
  | 'sprouts' | 'julienne' | 'mushroom' | 'egg' | 'friedEgg' | 'seeds'
  | 'chilies' | 'peppercorns' | 'peanuts' | 'cubes' | 'scallion' | 'slices'
  | 'noodles' | 'broth' | 'stirfry' | 'oyster'

export interface Ingredient {
  /** Shown on the chip and the bowl label. */
  label: string
  /** Which line of the "wall" ingredient list it comes from. */
  line: string
  tex: Tex
  colors: string[]
}

export interface Step {
  title: string
  /** The short instruction on the step card. */
  short: string
  /** The sentence(s) as they appear in the wall of text. */
  long: string
  ingredients: Ingredient[]
  /** Steps (1-based) whose output this step uses. */
  uses: number[]
  output: { tex: Tex; colors: string[] }
  color: string
}

export interface Recipe {
  id: string
  name: string
  switchLabel: string
  serves: string
  /** One line under the title in the wall. */
  dek: string
  /** The ingredient list as most sites print it: key → line text. */
  lines: { key: string; text: string }[]
  /** How the method paragraphs break, as step numbers per paragraph. */
  paragraphs: number[][]
  steps: Step[]
  dish: 'dolsot' | 'plate' | 'ramen'
  credit?: string
}

const C = {
  rice: ['#f6f2e7', '#e9e2cf'],
  gochujang: ['#a82c1c', '#c8412a'],
  sesameOil: ['#b9772a', '#d79a45'],
  sugar: ['#fbfaf6', '#e7e3d8'],
  vinegar: ['#e8dcb7', '#f3ead0'],
  garlic: ['#f1e8cf', '#e2d3ad'],
  beefRaw: ['#9a3434', '#b8524a'],
  beef: ['#5b2d20', '#7a4330'],
  soy: ['#3a2416', '#5b3a22'],
  spinach: ['#2f5a2a', '#47783a'],
  sprouts: ['#f4ecd2', '#e8cf6a'],
  scallion: ['#5f9a3e', '#eef0d8'],
  carrot: ['#e1782b', '#f0954a'],
  zucchini: ['#6f8f3a', '#e6edc8'],
  shiitake: ['#6b4a33', '#c9a983'],
  egg: ['#fffdf5', '#f2b21c'],
  seeds: ['#e7d2a2', '#c9a66b'],
  chicken: ['#f0cdb8', '#e6b79c'],
  chickenCooked: ['#c98a52', '#e0a86d'],
  wine: ['#c88a3a', '#e1a95a'],
  starch: ['#ffffff', '#ece9e1'],
  blackVinegar: ['#2a1a12', '#4a2f20'],
  ginger: ['#e9cf8c', '#d6b56a'],
  chilies: ['#a3201b', '#c83b25'],
  peppercorns: ['#7a2a1e', '#a0452e'],
  peanuts: ['#d7a96a', '#b98547'],
  chiliOil: ['#b3311a', '#e0662c'],
  miso: ['#c48a3a', '#a86d26'],
  sesamePaste: ['#9a6a35', '#c09257'],
  mushroom: ['#efe4cf', '#c7a77a'],
  sake: ['#f3f0e4', '#e4ddc8'],
  soyMilk: ['#f4ecd8', '#e8dcc0'],
  stock: ['#d9b46a', '#e8c88a'],
  noodles: ['#f0d98c', '#e3c46a'],
  broth: ['#d9894a', '#c76a2e'],
}

export const bibimbap: Recipe = {
  id: 'bibimbap',
  name: 'Bibimbap',
  switchLabel: 'Bibimbap',
  serves: 'Serves 2',
  dek: 'Rice, a little of everything, an egg, and a spoonful of sauce.',
  lines: [
    { key: 'rice', text: '1½ cups short-grain rice' },
    { key: 'beef', text: '150 g sirloin, thinly sliced' },
    { key: 'spinach', text: '200 g spinach' },
    { key: 'sprouts', text: '150 g soybean sprouts' },
    { key: 'carrot', text: '1 carrot' },
    { key: 'zucchini', text: '½ zucchini' },
    { key: 'shiitake', text: '6 shiitake mushrooms' },
    { key: 'eggs', text: '2 eggs' },
    { key: 'scallion', text: '1 scallion, chopped' },
    { key: 'garlic', text: '3 cloves garlic, minced, divided' },
    { key: 'gochujang', text: '2 tbsp gochujang' },
    { key: 'sesameoil', text: '2 tbsp toasted sesame oil, divided' },
    { key: 'soy', text: '4 tsp soy sauce, divided' },
    { key: 'sugar', text: '2 tsp sugar, divided' },
    { key: 'vinegar', text: '1 tsp rice vinegar' },
    { key: 'seeds', text: 'Toasted sesame seeds' },
    { key: 'pantry', text: 'Salt and neutral oil' },
  ],
  paragraphs: [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]],
  dish: 'dolsot',
  steps: [
    {
      title: 'Rice', color: '#a98a4f',
      short: 'Rinse until the water runs clear, then cook.',
      long: 'Rinse the {rice} until the water runs clear and cook it with 1¾ cups of water.',
      ingredients: [{ label: '1½ cups rice', line: 'rice', tex: 'rice', colors: C.rice }],
      uses: [], output: { tex: 'rice', colors: C.rice },
    },
    {
      title: 'Gochujang sauce', color: '#b0402b',
      short: 'Stir together and set aside.',
      long: 'Stir the {gochujang} with {sesame oil}, {sugar}, {rice vinegar} and a clove of {garlic}.',
      ingredients: [
        { label: '2 tbsp gochujang', line: 'gochujang', tex: 'paste', colors: C.gochujang },
        { label: '1 tbsp sesame oil', line: 'sesameoil', tex: 'liquid', colors: C.sesameOil },
        { label: '1 tsp sugar', line: 'sugar', tex: 'powder', colors: C.sugar },
        { label: '1 tsp rice vinegar', line: 'vinegar', tex: 'liquid', colors: C.vinegar },
        { label: '1 clove garlic', line: 'garlic', tex: 'mince', colors: C.garlic },
      ],
      uses: [], output: { tex: 'paste', colors: C.gochujang },
    },
    {
      title: 'Beef', color: '#7a3b2e',
      short: 'Marinate, then sear hot and fast.',
      long: 'Toss the {beef} with {soy sauce}, {sugar}, {garlic} and {sesame oil}, then sear it hot and fast.',
      ingredients: [
        { label: '150 g sirloin', line: 'beef', tex: 'strips', colors: C.beefRaw },
        { label: '1 tbsp soy sauce', line: 'soy', tex: 'liquid', colors: C.soy },
        { label: '1 tsp sugar', line: 'sugar', tex: 'powder', colors: C.sugar },
        { label: '1 clove garlic', line: 'garlic', tex: 'mince', colors: C.garlic },
        { label: '1 tsp sesame oil', line: 'sesameoil', tex: 'liquid', colors: C.sesameOil },
      ],
      uses: [], output: { tex: 'strips', colors: C.beef },
    },
    {
      title: 'Spinach', color: '#3f6b35',
      short: 'Blanch, squeeze dry and season.',
      long: 'Blanch the {spinach} for 30 seconds, squeeze it dry, and season it with {garlic}, {sesame oil} and salt.',
      ingredients: [
        { label: '200 g spinach', line: 'spinach', tex: 'leaves', colors: C.spinach },
        { label: '1 clove garlic', line: 'garlic', tex: 'mince', colors: C.garlic },
        { label: '1 tsp sesame oil', line: 'sesameoil', tex: 'liquid', colors: C.sesameOil },
      ],
      uses: [], output: { tex: 'leaves', colors: C.spinach },
    },
    {
      title: 'Bean sprouts', color: '#b69a3c',
      short: 'Boil five minutes, drain and dress.',
      long: 'Boil the {soybean sprouts} for 5 minutes, drain, and toss with {scallion}, {sesame oil} and salt.',
      ingredients: [
        { label: '150 g soybean sprouts', line: 'sprouts', tex: 'sprouts', colors: C.sprouts },
        { label: '1 scallion', line: 'scallion', tex: 'scallion', colors: C.scallion },
        { label: '1 tsp sesame oil', line: 'sesameoil', tex: 'liquid', colors: C.sesameOil },
      ],
      uses: [], output: { tex: 'sprouts', colors: C.sprouts },
    },
    {
      title: 'Carrot', color: '#cf7330',
      short: 'Matchsticks, sautéed with salt.',
      long: 'Cut the {carrot} into matchsticks and sauté with a pinch of salt.',
      ingredients: [{ label: '1 carrot', line: 'carrot', tex: 'julienne', colors: C.carrot }],
      uses: [], output: { tex: 'julienne', colors: C.carrot },
    },
    {
      title: 'Zucchini', color: '#6f8f3a',
      short: 'The same as the carrot.',
      long: 'Do the same with the {zucchini}.',
      ingredients: [{ label: '½ zucchini', line: 'zucchini', tex: 'julienne', colors: C.zucchini }],
      uses: [], output: { tex: 'julienne', colors: C.zucchini },
    },
    {
      title: 'Shiitake', color: '#6b4a33',
      short: 'Slice and sauté until glossy.',
      long: 'Slice the {shiitake} and sauté with {soy sauce} until glossy.',
      ingredients: [
        { label: '6 shiitake', line: 'shiitake', tex: 'mushroom', colors: C.shiitake },
        { label: '1 tsp soy sauce', line: 'soy', tex: 'liquid', colors: C.soy },
      ],
      uses: [], output: { tex: 'mushroom', colors: C.shiitake },
    },
    {
      title: 'Eggs', color: '#d39b16',
      short: 'Fry sunny side up.',
      long: 'Fry the {eggs} sunny side up.',
      ingredients: [{ label: '2 eggs', line: 'eggs', tex: 'egg', colors: C.egg }],
      uses: [], output: { tex: 'friedEgg', colors: C.egg },
    },
    {
      title: 'Assemble', color: '#2b2622',
      short: 'Rice, everything on top, the egg, the sauce.',
      long: 'Pile the rice into bowls, arrange everything on top, add an egg and a spoonful of sauce, and finish with {sesame seeds}.',
      ingredients: [{ label: 'Sesame seeds', line: 'seeds', tex: 'seeds', colors: C.seeds }],
      uses: [1, 2, 3, 4, 5, 6, 7, 8, 9], output: { tex: 'rice', colors: C.rice },
    },
  ],
}

export const kungPao: Recipe = {
  id: 'kungpao',
  name: 'Kung pao chicken',
  switchLabel: 'Kung pao',
  serves: 'Serves 2',
  dek: 'Four minutes in the wok. Everything else happens before.',
  lines: [
    { key: 'chicken', text: '300 g boneless chicken thighs' },
    { key: 'soy', text: '1 tbsp + 2 tsp soy sauce, divided' },
    { key: 'wine', text: '1 tsp Shaoxing wine' },
    { key: 'starch', text: '1 tbsp cornstarch, divided' },
    { key: 'vinegar', text: '1 tbsp Chinkiang black vinegar' },
    { key: 'sugar', text: '1 tbsp sugar' },
    { key: 'sesameoil', text: '1 tsp sesame oil' },
    { key: 'garlic', text: '3 cloves garlic' },
    { key: 'ginger', text: '2 cm piece ginger' },
    { key: 'scallions', text: '4 scallions' },
    { key: 'chilies', text: '10 dried red chillies' },
    { key: 'pepper', text: '1 tsp Sichuan peppercorns' },
    { key: 'peanuts', text: '½ cup roasted peanuts' },
    { key: 'pantry', text: '2 tbsp neutral oil, plus water' },
  ],
  paragraphs: [[1, 2, 3, 4, 5], [6, 7]],
  dish: 'plate',
  steps: [
    {
      title: 'Chicken', color: '#c27a4f',
      short: 'Cube and marinate.',
      long: 'Cut the {chicken} into small cubes and mix with {soy sauce}, {Shaoxing wine} and {cornstarch}.',
      ingredients: [
        { label: '300 g chicken thighs', line: 'chicken', tex: 'cubes', colors: C.chicken },
        { label: '1 tsp soy sauce', line: 'soy', tex: 'liquid', colors: C.soy },
        { label: '1 tsp Shaoxing wine', line: 'wine', tex: 'liquid', colors: C.wine },
        { label: '2 tsp cornstarch', line: 'starch', tex: 'powder', colors: C.starch },
      ],
      uses: [], output: { tex: 'cubes', colors: C.chicken },
    },
    {
      title: 'Sauce', color: '#5b3a22',
      short: 'Stir with two tablespoons of water.',
      long: 'Stir the {black vinegar}, {soy sauce}, {sugar}, {cornstarch} and {sesame oil} with 2 tablespoons of water.',
      ingredients: [
        { label: '1 tbsp black vinegar', line: 'vinegar', tex: 'liquid', colors: C.blackVinegar },
        { label: '1 tbsp soy sauce', line: 'soy', tex: 'liquid', colors: C.soy },
        { label: '1 tbsp sugar', line: 'sugar', tex: 'powder', colors: C.sugar },
        { label: '1 tsp cornstarch', line: 'starch', tex: 'powder', colors: C.starch },
        { label: '1 tsp sesame oil', line: 'sesameoil', tex: 'liquid', colors: C.sesameOil },
      ],
      uses: [], output: { tex: 'liquid', colors: C.blackVinegar },
    },
    {
      title: 'Aromatics', color: '#8a9a3e',
      short: 'Slice the garlic and ginger; cut the scallions.',
      long: 'Slice the {garlic} and {ginger}, and cut the {scallions} into short lengths.',
      ingredients: [
        { label: '3 cloves garlic', line: 'garlic', tex: 'slices', colors: C.garlic },
        { label: '2 cm ginger', line: 'ginger', tex: 'slices', colors: C.ginger },
        { label: '4 scallions', line: 'scallions', tex: 'scallion', colors: C.scallion },
      ],
      uses: [], output: { tex: 'scallion', colors: C.scallion },
    },
    {
      title: 'Chillies', color: '#a3201b',
      short: 'Snip, shake out the seeds; measure the peppercorns.',
      long: 'Snip the {dried chillies} in half and shake out the seeds, and measure the {Sichuan peppercorns}.',
      ingredients: [
        { label: '10 dried chillies', line: 'chilies', tex: 'chilies', colors: C.chilies },
        { label: '1 tsp Sichuan peppercorns', line: 'pepper', tex: 'peppercorns', colors: C.peppercorns },
      ],
      uses: [], output: { tex: 'chilies', colors: C.chilies },
    },
    {
      title: 'Peanuts', color: '#b98547',
      short: 'Measure, and keep them close.',
      long: 'Have the {roasted peanuts} ready.',
      ingredients: [{ label: '½ cup peanuts', line: 'peanuts', tex: 'peanuts', colors: C.peanuts }],
      uses: [], output: { tex: 'peanuts', colors: C.peanuts },
    },
    {
      title: 'Stir-fry', color: '#2b2622',
      short: 'Chillies, chicken, aromatics, sauce. About four minutes.',
      long: 'Fry the chillies and peppercorns in very hot oil until fragrant, add the chicken and cook through, then the aromatics, then the sauce, stirring until it turns glossy.',
      ingredients: [],
      uses: [4, 1, 3, 2], output: { tex: 'stirfry', colors: C.chickenCooked },
    },
    {
      title: 'Finish', color: '#2b2622',
      short: 'Toss in the peanuts and serve.',
      long: 'Toss in the peanuts and serve with rice.',
      ingredients: [],
      uses: [6, 5], output: { tex: 'stirfry', colors: C.chickenCooked },
    },
  ],
}

export const tantanmen: Recipe = {
  id: 'tantanmen',
  name: 'Tantanmen',
  switchLabel: 'Tantanmen',
  serves: '2 bowls',
  dek: 'A rich sesame ramen. A real recipe, as one cook keeps it on Spoonjoy.',
  credit: 'From a Spoonjoy cook’s own recipe box, lightly trimmed.',
  lines: [
    { key: 'sesame', text: '2 tbsp sesame paste (neri goma)' },
    { key: 'miso', text: '1 tsp miso' },
    { key: 'soy', text: '1 tbsp soy sauce' },
    { key: 'vinegar', text: '1 tsp unseasoned rice vinegar' },
    { key: 'chilioil', text: '1 tbsp chili oil' },
    { key: 'sugar', text: '5 g sugar' },
    { key: 'mushrooms', text: '6 king oyster mushrooms' },
    { key: 'sake', text: '¼ cup water or sake' },
    { key: 'stock', text: '1½ cups stock' },
    { key: 'soymilk', text: '1½ cups unsweetened soy milk' },
    { key: 'noodles', text: '2 servings noodles' },
    { key: 'pantry', text: 'Oil, salt, pepper and MSG to taste' },
  ],
  paragraphs: [[1, 2], [3, 4]],
  dish: 'ramen',
  steps: [
    {
      title: 'Tare', color: '#b3311a',
      short: 'Mix the soup seasoning and set it aside.',
      long: 'In a bowl, mix the {sesame paste} and {miso}. Add the {soy sauce}, {rice vinegar}, {chili oil} and {sugar}, mix, and set aside.',
      ingredients: [
        { label: '2 tbsp sesame paste', line: 'sesame', tex: 'paste', colors: C.sesamePaste },
        { label: '1 tsp miso', line: 'miso', tex: 'paste', colors: C.miso },
        { label: '1 tbsp soy sauce', line: 'soy', tex: 'liquid', colors: C.soy },
        { label: '1 tsp rice vinegar', line: 'vinegar', tex: 'liquid', colors: C.vinegar },
        { label: '1 tbsp chili oil', line: 'chilioil', tex: 'liquid', colors: C.chiliOil },
        { label: '5 g sugar', line: 'sugar', tex: 'powder', colors: C.sugar },
      ],
      uses: [], output: { tex: 'paste', colors: C.sesamePaste },
    },
    {
      title: 'Mushrooms', color: '#8a6a45',
      short: 'Steam, boil off the water, then sear. Keep the fond.',
      long: 'Cut the {mushrooms} into large strips and steam them in the pot with the {water or sake}. Once the water is gone, add oil and sear them well. Take them out but leave the fond in the pot.',
      ingredients: [
        { label: '6 king oyster mushrooms', line: 'mushrooms', tex: 'oyster', colors: C.mushroom },
        { label: '¼ cup water or sake', line: 'sake', tex: 'liquid', colors: C.sake },
      ],
      uses: [], output: { tex: 'oyster', colors: ['#c99a5e', '#8a5a2e'] },
    },
    {
      title: 'Soup broth', color: '#c76a2e',
      short: 'Tare into the pot, then stock, then soy milk. A little too salty.',
      long: 'Add the tare to the pot and slowly stir in the {stock}, then the {soy milk}. Salt it until it is just a little too salty; the noodles will soften it.',
      ingredients: [
        { label: '1½ cups stock', line: 'stock', tex: 'liquid', colors: C.stock },
        { label: '1½ cups soy milk', line: 'soymilk', tex: 'liquid', colors: C.soyMilk },
      ],
      uses: [1, 2], output: { tex: 'broth', colors: C.broth },
    },
    {
      title: 'The bowl', color: '#2b2622',
      short: 'Noodles, broth, mushrooms on top.',
      long: 'Cook the {noodles}, drain, pour the broth over, and put the mushrooms on top.',
      ingredients: [{ label: '2 servings noodles', line: 'noodles', tex: 'noodles', colors: C.noodles }],
      uses: [3, 2], output: { tex: 'broth', colors: C.broth },
    },
  ],
}

export const recipes = [bibimbap, kungPao, tantanmen]
