// 5-Category Educational Curriculum for Scout Island 3D:
// 1. ABC (Alphabet & Words)
// 2. Math (Counting, Addition & Subtraction)
// 3. Logic (Patterns, Odd-One-Out, Habitats & Science Reasoning)
// 4. Creativity (Color Mixing, Art Tools, Musical Instruments & Design)
// 5. Shape (2D/3D Geometric Shapes, Colors & Real-World Shapes)
// Every single question has a dedicated 100% exact-read neural voice MP3 clip!

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const CATEGORIES = [
  { id: 'abc', name: 'ABC', emoji: '🔤', color: '#3b82f6', title: 'ABC & First Words' },
  { id: 'math', name: 'Math', emoji: '🔢', color: '#22c55e', title: 'Counting & Math Orchard' },
  { id: 'logic', name: 'Logic', emoji: '🧠', color: '#f97316', title: 'Logic & Nature Safari' },
  { id: 'creativity', name: 'Creativity', emoji: '🎨', color: '#ec4899', title: 'Creativity & Color Lab' },
  { id: 'shape', name: 'Shape', emoji: '⭐', color: '#8b5cf6', title: 'Shapes & Geometry Park' },
  { id: 'emotions', name: 'Kindness', emoji: '❤️', color: '#f43f5e', title: 'Kindness & Emotions Camp' },
  { id: 'habits', name: 'Habits', emoji: '🧭', color: '#0d9488', title: 'Daily Habits & Safety' },
  { id: 'opposites', name: 'Words', emoji: '🔍', color: '#6366f1', title: 'Opposites & Everyday Words' },
  { id: 'sounds', name: 'Sounds', emoji: '🎵', color: '#d946ef', title: 'Sounds & Rhythm Lab' },
  { id: 'memory', name: 'Memory', emoji: '👀', color: '#f59e0b', title: 'Memory & Shadow Mystery' },
  { id: 'discovery', name: 'Discovery', emoji: '🌊', color: '#0ea5e9', title: 'Ocean & Space Discovery' }
];

export const NUMBER_WORDS = [
  'Zero', 'One', 'Two', 'Three', 'Four', 'Five',
  'Six', 'Seven', 'Eight', 'Nine', 'Ten'
];

export const SAFARI_ANIMALS = [
  {
    id: 'fox',
    glb: '/models/Fox.glb',
    scale: 0.55,
    targetHeight: 1.05,
    animIdle: 'AnimalArmature|Idle',
    animWalk: 'AnimalArmature|Walk',
    animEat: 'AnimalArmature|Eating',
    name: 'Foxy the Fox',
    species: 'Red Fox',
    emoji: '🦊',
    favCategory: 'logic',
    dialogues: [
      {
        clipKey: 'greet_fox_1',
        text: "Hey there, Little Scout! I'm Foxy the Red Fox! Welcome to my forest home! Did you know I sleep in a cozy underground burrow called a Den, and I wrap my big fluffy tail around my nose like a warm blanket?"
      },
      {
        clipKey: 'greet_fox_2',
        text: 'I have super sharp ears! I can even hear a tiny mouse squeaking under the grass! Want to play ten fun forest challenges with me?'
      }
    ],
    x: -19,
    z: -7
  },
  {
    id: 'shiba',
    glb: '/models/ShibaInu.glb',
    scale: 0.48,
    targetHeight: 0.95,
    animIdle: 'AnimalArmature|Idle',
    animWalk: 'AnimalArmature|Walk',
    animEat: 'AnimalArmature|Eating',
    name: 'Toby the Puppy',
    species: 'Shiba Dog',
    emoji: '🐶',
    favCategory: 'shape',
    dialogues: [
      {
        clipKey: 'greet_shiba_1',
        text: "Woof, hello friend! I'm Toby the Puppy! I'm so excited you came to play with me! Whenever I'm happy, I wag my curly tail as fast as I can!"
      },
      {
        clipKey: 'greet_shiba_2',
        text: "Did you know dogs have an amazing sense of smell? My wet nose can smell yummy treats from far away! Let's play our game together!"
      }
    ],
    x: -27,
    z: 6
  },
  {
    id: 'deer',
    glb: '/models/Deer.glb',
    scale: 0.52,
    targetHeight: 1.45,
    animIdle: 'AnimalArmature|Idle',
    animWalk: 'AnimalArmature|Walk',
    animEat: 'AnimalArmature|Eating',
    name: 'Bambi the Deer',
    species: 'Forest Deer',
    emoji: '🦌',
    favCategory: 'logic',
    dialogues: [
      {
        clipKey: 'greet_deer_1',
        text: "Hello, Little Scout! I'm Bambi the Forest Deer! I love leaping over logs and munching on tender green leaves and sweet berries in the woods!"
      },
      {
        clipKey: 'greet_deer_2',
        text: "Did you know a baby deer is called a Fawn, and has little white spots on its back to hide in the sunshine? Let's test your nature skills!"
      }
    ],
    x: -15,
    z: 16
  },
  {
    id: 'cow',
    glb: '/models/Cow.glb',
    scale: 0.48,
    targetHeight: 1.4,
    animIdle: 'AnimalArmature|Eating',
    animWalk: 'AnimalArmature|Walk',
    animEat: 'AnimalArmature|Eating',
    name: 'Daisy the Cow',
    species: 'Meadow Cow',
    emoji: '🐮',
    favCategory: 'creativity',
    dialogues: [
      {
        clipKey: 'greet_cow_1',
        text: "Howdy, Little Scout! I'm Daisy the Meadow Cow! I spend my sunny days chewing fresh green grass and making delicious milk for cheese and butter!"
      },
      {
        clipKey: 'greet_cow_2',
        text: 'Did you know cows have four parts in their tummy to help digest tough grass, and a baby cow is called a Calf? Ready to play together?'
      }
    ],
    x: -31,
    z: -12
  },
  {
    id: 'horse',
    glb: '/models/Horse.glb',
    scale: 0.48,
    targetHeight: 1.55,
    animIdle: 'AnimalArmature|Idle',
    animWalk: 'AnimalArmature|Walk',
    animEat: 'AnimalArmature|Eating',
    name: 'Rusty the Horse',
    species: 'Meadow Horse',
    emoji: '🐴',
    favCategory: 'math',
    dialogues: [
      {
        clipKey: 'greet_horse_1',
        text: "Hey partner! I'm Rusty the Horse! I have strong hooves for galloping fast across the island meadow!"
      },
      {
        clipKey: 'greet_horse_2',
        text: "Did you know horses can sleep while standing up on all four legs, and a young horse is called a Foal? Let's race through ten fun questions!"
      }
    ],
    x: -13,
    z: 6
  },
  {
    id: 'duck',
    glb: '/models/duck.glb',
    scale: 4.2,
    targetHeight: 0.72,
    animIdle: null,
    animWalk: null,
    name: 'Ducky the Duck',
    species: 'Pond Duck',
    emoji: '🦆',
    favCategory: 'abc',
    dialogues: [
      {
        clipKey: 'greet_duck_1',
        text: "Hi Little Scout! I'm Ducky! Welcome to my sparkling blue pond! My webbed feet work just like little paddles to help me swim!"
      },
      {
        clipKey: 'greet_duck_2',
        text: 'Did you know my feathers are waterproof, so my tummy stays warm and dry even when I dive for pond plants? Come play with me!'
      }
    ],
    x: -24,
    z: 20
  },
  {
    id: 'alpaca',
    glb: '/models/Alpaca.glb',
    scale: 0.5,
    targetHeight: 1.45,
    animIdle: 'AnimalArmature|Idle',
    animWalk: 'AnimalArmature|Walk',
    animEat: 'AnimalArmature|Eating',
    name: 'Fluffy the Alpaca',
    species: 'Woolly Alpaca',
    emoji: '🦙',
    favCategory: 'creativity',
    dialogues: [
      {
        clipKey: 'greet_alpaca_1',
        text: "Hiya Scout! I'm Fluffy the Alpaca! Touch my super soft coat, it grows thick curly fleece that keeps me warm in cool mountain air!"
      },
      {
        clipKey: 'greet_alpaca_2',
        text: 'Did you know alpacas love humming softly when we feel happy and curious? Let us paint, imagine, and play ten creative puzzles!'
      }
    ],
    x: -35,
    z: 2
  },
  {
    id: 'husky',
    glb: '/models/Husky.glb',
    scale: 0.48,
    targetHeight: 1.05,
    animIdle: 'AnimalArmature|Idle',
    animWalk: 'AnimalArmature|Walk',
    animEat: 'AnimalArmature|Eating',
    name: 'Balto the Husky',
    species: 'Adventure Husky',
    emoji: '🐺',
    favCategory: 'math',
    dialogues: [
      {
        clipKey: 'greet_husky_1',
        text: "Aroo! Hello Explorer! I'm Balto the Husky! My thick double coat keeps me cozy even in deep winter snow, and I love running across bridges!"
      },
      {
        clipKey: 'greet_husky_2',
        text: 'Huskies are team players who love counting stars and pulling sleds together! Want to count and solve ten fun puzzles with me?'
      }
    ],
    x: -21,
    z: -18
  },
  {
    id: 'triceratops',
    glb: '/models/Triceratops.glb',
    scale: 0.3,
    targetHeight: 1.95,
    animIdle: 'Armature|Triceratops_Idle',
    animWalk: 'Armature|Triceratops_Walk',
    name: 'Trixie the Triceratops',
    species: 'Three-Horned Dino',
    emoji: '🦕',
    favCategory: 'logic',
    dialogues: [
      {
        clipKey: 'greet_triceratops_1',
        text: "Stomp stomp! Welcome to Dino Island, Little Scout! I'm Trixie the Triceratops! Count my three big horns on my head and my giant leafy frill!"
      },
      {
        clipKey: 'greet_triceratops_2',
        text: 'Even though I look mighty, I only munch on crunchy ferns, leaves, and plants! Want to play ten clever dinosaur logic puzzles with me?'
      }
    ],
    x: -58,
    z: -39
  },
  {
    id: 'stegosaurus',
    glb: '/models/Stegosaurus.glb',
    scale: 0.24,
    targetHeight: 2.05,
    animIdle: 'Armature|Stegosaurus_Idle',
    animWalk: 'Armature|Stegosaurus_Walk',
    name: 'Spike the Stegosaurus',
    species: 'Spiky Dino',
    emoji: '🦖',
    favCategory: 'shape',
    dialogues: [
      {
        clipKey: 'greet_stegosaurus_1',
        text: "Roar hello, friend! I'm Spike the Stegosaurus! Look along my back, I wear two rows of diamond-shaped plates that warm me up in the sunshine!"
      },
      {
        clipKey: 'greet_stegosaurus_2',
        text: 'My spiky tail helps protect me while I snack on juicy bushes! Ready to spot shapes and patterns on Dino Island?'
      }
    ],
    x: -72,
    z: -46
  },
  {
    id: 'apatos',
    glb: '/models/Apatosaurus.glb',
    scale: 0.11,
    targetHeight: 3.6,
    animIdle: 'Armature|Apatosaurus_Idle',
    animWalk: 'Armature|Apatosaurus_Walk',
    name: 'Longneck the Apatosaurus',
    species: 'Giant Long-Neck',
    emoji: '🦕',
    favCategory: 'math',
    dialogues: [
      {
        clipKey: 'greet_apatos_1',
        text: "Hoo-ooo Little Scout! Way up here! I'm Longneck the Apatosaurus! My super long neck lets me reach yummy green leaves at the very top of tall palm trees!"
      },
      {
        clipKey: 'greet_apatos_2',
        text: 'From up high I can see every bridge, island, and dinosaur egg below! Want to count along with a gentle giant?'
      }
    ],
    x: -63,
    z: -55
  },
  {
    id: 'crab',
    glb: '/models/Crab.glb',
    scale: 0.72,
    targetHeight: 0.95,
    animIdle: 'MonsterArmature|Idle',
    animWalk: 'MonsterArmature|Walk',
    animDance: 'MonsterArmature|Dance',
    name: 'Captain Crabby',
    species: 'Beach Crab',
    emoji: '🦀',
    favCategory: 'abc',
    dialogues: [
      {
        clipKey: 'greet_crab_1',
        text: "Click-clack ahoy, Little Scout! I'm Captain Crabby of Coral Beach! Look at my bright red pincers, and guess how I walk across the warm sand—sideways!"
      },
      {
        clipKey: 'greet_crab_2',
        text: 'My hard shell acts like knight armor while I watch colorful ocean fish swim past the pier! Want to spell sunny beach words with me?'
      }
    ],
    x: 2,
    z: 72
  }
];

// =========================================================================
// CATEGORY 1: ABC (29 Exact-Read Word & Phonics Questions!)
// =========================================================================
export const ABC_QUESTION_POOL = [
  { word: 'APPLE', displayPattern: '_ P P L E', targetLetter: 'A', emoji: '🍎', question: 'Which letter does the word APPLE start with?', clipKey: 'word_APPLE' },
  { word: 'BEAR', displayPattern: '_ E A R', targetLetter: 'B', emoji: '🐻', question: 'Which letter does the word BEAR start with?', clipKey: 'word_BEAR' },
  { word: 'CAT', displayPattern: '_ A T', targetLetter: 'C', emoji: '🐱', question: 'Which letter does the word CAT begin with?', clipKey: 'word_CAT' },
  { word: 'COW', displayPattern: '_ O W', targetLetter: 'C', emoji: '🐮', question: 'Which letter does the word COW begin with?', clipKey: 'word_COW' },
  { word: 'DEER', displayPattern: '_ E E R', targetLetter: 'D', emoji: '🦌', question: 'Which letter does the word DEER start with?', clipKey: 'word_DEER' },
  { word: 'DOG', displayPattern: '_ O G', targetLetter: 'D', emoji: '🐶', question: 'Which letter does the word DOG start with?', clipKey: 'word_DOG' },
  { word: 'DUCK', displayPattern: '_ U C K', targetLetter: 'D', emoji: '🦆', question: 'Which letter does the word DUCK start with?', clipKey: 'word_DUCK' },
  { word: 'ELEPHANT', displayPattern: '_ L E P H A N T', targetLetter: 'E', emoji: '🐘', question: 'Which letter does ELEPHANT start with?', clipKey: 'word_ELEPHANT' },
  { word: 'FOX', displayPattern: '_ O X', targetLetter: 'F', emoji: '🦊', question: 'Which letter does the word FOX start with?', clipKey: 'word_FOX' },
  { word: 'GIRAFFE', displayPattern: '_ I R A F F E', targetLetter: 'G', emoji: '🦒', question: 'Which letter does GIRAFFE begin with?', clipKey: 'word_GIRAFFE' },
  { word: 'HORSE', displayPattern: '_ O R S E', targetLetter: 'H', emoji: '🐴', question: 'Which letter does the word HORSE begin with?', clipKey: 'word_HORSE' },
  { word: 'IGLOO', displayPattern: '_ G L O O', targetLetter: 'I', emoji: '❄️', question: 'Which letter does the word IGLOO start with?', clipKey: 'word_IGLOO' },
  { word: 'KITE', displayPattern: '_ I T E', targetLetter: 'K', emoji: '🪁', question: 'Which letter does the word KITE start with?', clipKey: 'word_KITE' },
  { word: 'LION', displayPattern: '_ I O N', targetLetter: 'L', emoji: '🦁', question: 'Which letter does the word LION begin with?', clipKey: 'word_LION' },
  { word: 'MONKEY', displayPattern: '_ O N K E Y', targetLetter: 'M', emoji: '🐵', question: 'Which letter does MONKEY start with?', clipKey: 'word_MONKEY' },
  { word: 'NEST', displayPattern: '_ E S T', targetLetter: 'N', emoji: '🪺', question: 'Which letter does the word NEST begin with?', clipKey: 'word_NEST' },
  { word: 'ORANGE', displayPattern: '_ R A N G E', targetLetter: 'O', emoji: '🍊', question: 'Which letter does ORANGE start with?', clipKey: 'word_ORANGE' },
  { word: 'PANDA', displayPattern: '_ A N D A', targetLetter: 'P', emoji: '🐼', question: 'Which letter does the word PANDA begin with?', clipKey: 'word_PANDA' },
  { word: 'QUEEN', displayPattern: '_ U E E N', targetLetter: 'Q', emoji: '👑', question: 'Which letter does the word QUEEN start with?', clipKey: 'word_QUEEN' },
  { word: 'RABBIT', displayPattern: '_ A B B I T', targetLetter: 'R', emoji: '🐰', question: 'Which letter does RABBIT start with?', clipKey: 'word_RABBIT' },
  { word: 'STAR', displayPattern: '_ T A R', targetLetter: 'S', emoji: '⭐', question: 'Which letter does the word STAR start with?', clipKey: 'word_STAR' },
  { word: 'SUN', displayPattern: '_ U N', targetLetter: 'S', emoji: '🌞', question: 'Which letter does the word SUN start with?', clipKey: 'word_SUN' },
  { word: 'TREE', displayPattern: '_ R E E', targetLetter: 'T', emoji: '🌳', question: 'Which letter does the word TREE begin with?', clipKey: 'word_TREE' },
  { word: 'ZEBRA', displayPattern: '_ E B R A', targetLetter: 'Z', emoji: '🦓', question: 'Which letter does the word ZEBRA begin with?', clipKey: 'word_ZEBRA' },
  { word: 'DINOSAUR', displayPattern: '_ I N O S A U R', targetLetter: 'D', emoji: '🦕', question: 'Which letter does the word DINOSAUR start with?', clipKey: 'word_DINOSAUR' },
  { word: 'CRAB', displayPattern: '_ R A B', targetLetter: 'C', emoji: '🦀', question: 'Which letter does the word CRAB start with?', clipKey: 'word_CRAB' },
  { word: 'BOAT', displayPattern: '_ O A T', targetLetter: 'B', emoji: '⛵', question: 'Which letter does the word BOAT start with?', clipKey: 'word_BOAT' },
  { word: 'FISH', displayPattern: '_ I S H', targetLetter: 'F', emoji: '🐠', question: 'Which letter does the word FISH start with?', clipKey: 'word_FISH' },
  // Ending & Middle Vowel Exact-Read Questions
  { word: 'FOX', displayPattern: 'F O _', targetLetter: 'X', emoji: '🦊', question: 'Listen to the end of FOX! Which letter finishes the word FOX?', clipKey: 'abc_end_FOX' },
  { word: 'CAT', displayPattern: 'C A _', targetLetter: 'T', emoji: '🐱', question: 'Listen to the end of CAT! Which letter finishes the word CAT?', clipKey: 'abc_end_CAT' },
  { word: 'DOG', displayPattern: 'D O _', targetLetter: 'G', emoji: '🐶', question: 'Listen to the end of DOG! Which letter finishes the word DOG?', clipKey: 'abc_end_DOG' },
  { word: 'SUN', displayPattern: 'S _ N', targetLetter: 'U', emoji: '🌞', question: 'Look at SUN! Which vowel letter belongs in the middle of S _ N?', clipKey: 'abc_mid_SUN' },
  { word: 'ZEBRA', displayPattern: 'Z E B R _', targetLetter: 'A', emoji: '🦓', question: 'Which letter goes at the very end of the word ZEBRA?', clipKey: 'abc_end_ZEBRA' }
];

// =========================================================================
// CATEGORY 2: MATH (15 Exact-Read Counting, Addition & Subtraction Questions!)
// =========================================================================
export const MATH_QUESTION_POOL = [
  { id: 'math_q1', clipKey: 'math_q1', type: 'count', fruit: '🍎', fruitName: 'Red Apples', a: 3, b: 0, count: 3, question: 'How many Red Apples are in the basket? Tap each apple to count them!' },
  { id: 'math_q2', clipKey: 'math_q2', type: 'count', fruit: '🍌', fruitName: 'Yellow Bananas', a: 4, b: 0, count: 4, question: 'How many Yellow Bananas do you see? Tap each banana to count them!' },
  { id: 'math_q3', clipKey: 'math_q3', type: 'count', fruit: '🍊', fruitName: 'Sweet Oranges', a: 5, b: 0, count: 5, question: 'How many Sweet Oranges are there? Tap each orange to count them out loud!' },
  { id: 'math_q4', clipKey: 'math_q4', type: 'count', fruit: '🍓', fruitName: 'Strawberries', a: 6, b: 0, count: 6, question: 'How many red Strawberries are in the basket? Tap each strawberry to count!' },
  { id: 'math_q5', clipKey: 'math_q5', type: 'count', fruit: '🍐', fruitName: 'Green Pears', a: 7, b: 0, count: 7, question: 'How many Green Pears can you count? Tap each pear one by one!' },
  { id: 'math_q6', clipKey: 'math_q6', type: 'count', fruit: '🍇', fruitName: 'Purple Grapes', a: 8, b: 0, count: 8, question: 'How many Purple Grape bunches are there? Tap each one to count them!' },
  { id: 'math_q7', clipKey: 'math_q7', type: 'add', fruit: '🍎', fruitName: 'Red Apples', a: 2, b: 1, count: 3, question: '2 + 1 = ? What is two Red Apples plus one more Red Apple?' },
  { id: 'math_q8', clipKey: 'math_q8', type: 'add', fruit: '🍊', fruitName: 'Sweet Oranges', a: 2, b: 2, count: 4, question: '2 + 2 = ? What is two Sweet Oranges plus two more Sweet Oranges?' },
  { id: 'math_q9', clipKey: 'math_q9', type: 'add', fruit: '🍌', fruitName: 'Yellow Bananas', a: 3, b: 2, count: 5, question: '3 + 2 = ? What is three Yellow Bananas plus two more Yellow Bananas?' },
  { id: 'math_q10', clipKey: 'math_q10', type: 'add', fruit: '🍓', fruitName: 'Strawberries', a: 3, b: 3, count: 6, question: '3 + 3 = ? What is three Strawberries plus three more Strawberries?' },
  { id: 'math_q11', clipKey: 'math_q11', type: 'add', fruit: '🍎', fruitName: 'Red Apples', a: 4, b: 3, count: 7, question: '4 + 3 = ? What is four Red Apples plus three more Red Apples?' },
  { id: 'math_q12', clipKey: 'math_q12', type: 'add', fruit: '🍊', fruitName: 'Oranges', a: 5, b: 3, count: 8, question: '5 + 3 = ? What is five Oranges plus three more Oranges altogether?' },
  { id: 'math_q13', clipKey: 'math_q13', type: 'sub', fruit: '🍎', fruitName: 'Red Apples', a: 4, b: 1, count: 3, question: '4 - 1 = ? We have four Red Apples and share one with Foxy! How many are left?' },
  { id: 'math_q14', clipKey: 'math_q14', type: 'sub', fruit: '🍌', fruitName: 'Yellow Bananas', a: 5, b: 2, count: 3, question: '5 - 2 = ? We have five Yellow Bananas and give two away! How many are left?' },
  { id: 'math_q15', clipKey: 'math_q15', type: 'sub', fruit: '🍓', fruitName: 'Strawberries', a: 6, b: 2, count: 4, question: '6 - 2 = ? We have six Strawberries and share two with Bambi! How many are left?' }
];

// =========================================================================
// CATEGORY 3: LOGIC (15 Exact-Read Pattern, Odd-One-Out & Science Questions!)
// =========================================================================
export const LOGIC_QUESTION_POOL = [
  {
    id: 'logic_q1',
    clipKey: 'logic_q1',
    question: 'Look at the pattern: 🍎 🍌 🍎 🍌 🍎 ... Which fruit comes next?',
    correctId: 'banana',
    choices: [
      { id: 'banana', emoji: '🍌', label: 'Yellow Banana' },
      { id: 'apple', emoji: '🍎', label: 'Red Apple' },
      { id: 'grape', emoji: '🍇', label: 'Purple Grapes' },
      { id: 'pear', emoji: '🍐', label: 'Green Pear' }
    ]
  },
  {
    id: 'logic_q2',
    clipKey: 'logic_q2',
    question: 'Look at the pattern: ⭐ 🔵 ⭐ 🔵 ⭐ ... Which shape comes next?',
    correctId: 'circle',
    choices: [
      { id: 'circle', emoji: '🔵', label: 'Blue Circle' },
      { id: 'star', emoji: '⭐', label: 'Golden Star' },
      { id: 'square', emoji: '🟩', label: 'Green Square' },
      { id: 'heart', emoji: '💜', label: 'Purple Heart' }
    ]
  },
  {
    id: 'logic_q3',
    clipKey: 'logic_q3',
    question: 'Look at the pattern: 🐶 🐱 🐶 🐱 🐶 ... Who comes next in line?',
    correctId: 'cat',
    choices: [
      { id: 'cat', emoji: '🐱', label: 'Cute Cat' },
      { id: 'dog', emoji: '🐶', label: 'Playful Puppy' },
      { id: 'cow', emoji: '🐮', label: 'Meadow Cow' },
      { id: 'fox', emoji: '🦊', label: 'Red Fox' }
    ]
  },
  {
    id: 'logic_q4',
    clipKey: 'sci_odd_fruit',
    question: 'Odd One Out! Which one of these is NOT a fruit you can eat?',
    correctId: 'truck',
    choices: [
      { id: 'truck', emoji: '🚒', label: 'Fire Truck' },
      { id: 'apple', emoji: '🍎', label: 'Red Apple' },
      { id: 'banana', emoji: '🍌', label: 'Yellow Banana' },
      { id: 'grape', emoji: '🍇', label: 'Purple Grapes' }
    ]
  },
  {
    id: 'logic_q5',
    clipKey: 'sci_fly_sky',
    question: 'Which animal has wings and feathers to fly high in the sky?',
    correctId: 'parrot',
    choices: [
      { id: 'parrot', emoji: '🦜', label: 'Colorful Parrot' },
      { id: 'cow', emoji: '🐮', label: 'Meadow Cow' },
      { id: 'dog', emoji: '🐶', label: 'Shiba Puppy' },
      { id: 'fox', emoji: '🦊', label: 'Red Fox' }
    ]
  },
  {
    id: 'logic_q6',
    clipKey: 'logic_q6',
    question: 'Which animal lives underwater and swims in the sea?',
    correctId: 'fish',
    choices: [
      { id: 'fish', emoji: '🐟', label: 'Ocean Fish' },
      { id: 'lion', emoji: '🦁', label: 'Safari Lion' },
      { id: 'bear', emoji: '🐻', label: 'Forest Bear' },
      { id: 'fox', emoji: '🦊', label: 'Red Fox' }
    ]
  },
  {
    id: 'logic_q7',
    clipKey: 'sci_fox_home',
    question: 'Where does Foxy the Red Fox sleep to stay warm and safe at night?',
    correctId: 'den',
    choices: [
      { id: 'den', emoji: '🕳️', label: 'Cozy Forest Den' },
      { id: 'ocean', emoji: '🌊', label: 'Deep Ocean' },
      { id: 'cloud', emoji: '☁️', label: 'Fluffy Cloud' },
      { id: 'ice', emoji: '🧊', label: 'Ice Cube' }
    ]
  },
  {
    id: 'logic_q8',
    clipKey: 'sci_cow_food',
    question: 'What healthy food does Daisy the Cow love to munch in the meadow?',
    correctId: 'grass',
    choices: [
      { id: 'grass', emoji: '🌿', label: 'Fresh Green Grass' },
      { id: 'rock', emoji: '🪨', label: 'Hard Rocks' },
      { id: 'shoe', emoji: '👟', label: 'Running Shoe' },
      { id: 'toy', emoji: '🪀', label: 'Plastic Yo-Yo' }
    ]
  },
  {
    id: 'logic_q9',
    clipKey: 'sci_baby_duck',
    question: 'What do we call a cute little baby Duck?',
    correctId: 'duckling',
    choices: [
      { id: 'duckling', emoji: '🐣', label: 'A Duckling' },
      { id: 'kitten', emoji: '🐱', label: 'A Kitten' },
      { id: 'calf', emoji: '🐮', label: 'A Calf' },
      { id: 'tadpole', emoji: '🐸', label: 'A Tadpole' }
    ]
  },
  {
    id: 'logic_q10',
    clipKey: 'sci_baby_deer',
    question: 'What is the special name for a spotted baby Deer?',
    correctId: 'fawn',
    choices: [
      { id: 'fawn', emoji: '🦌', label: 'A Fawn' },
      { id: 'piglet', emoji: '🐷', label: 'A Piglet' },
      { id: 'duckling', emoji: '🐣', label: 'A Duckling' },
      { id: 'cub', emoji: '🐻', label: 'A Bear Cub' }
    ]
  },
  {
    id: 'logic_q11',
    clipKey: 'sci_bee_make',
    question: 'What sweet golden food do busy Bees make inside their hive?',
    correctId: 'honey',
    choices: [
      { id: 'honey', emoji: '🍯', label: 'Sweet Honey' },
      { id: 'pizza', emoji: '🍕', label: 'Cheese Pizza' },
      { id: 'soup', emoji: '🥣', label: 'Noodle Soup' },
      { id: 'popcorn', emoji: '🍿', label: 'Popcorn' }
    ]
  },
  {
    id: 'logic_q12',
    clipKey: 'logic_q12',
    question: 'Think about animal sizes! Which of these animals is the BIGGEST and HEAVIEST?',
    correctId: 'elephant',
    choices: [
      { id: 'elephant', emoji: '🐘', label: 'Giant Elephant' },
      { id: 'mouse', emoji: '🐭', label: 'Tiny Mouse' },
      { id: 'ant', emoji: '🐜', label: 'Little Ant' },
      { id: 'bee', emoji: '🐝', label: 'Honey Bee' }
    ]
  },
  {
    id: 'logic_q13',
    clipKey: 'logic_q13',
    question: 'Which of these is the FASTEST way to travel across a long road?',
    correctId: 'car',
    choices: [
      { id: 'car', emoji: '🏎️', label: 'Fast Race Car' },
      { id: 'snail', emoji: '🐌', label: 'Slow Snail' },
      { id: 'turtle', emoji: '🐢', label: 'Green Turtle' },
      { id: 'rock', emoji: '🪨', label: 'Still Rock' }
    ]
  },
  {
    id: 'logic_q14',
    clipKey: 'logic_q14',
    question: 'What shines brightly in the dark sky at NIGHT along with the stars?',
    correctId: 'moon',
    choices: [
      { id: 'moon', emoji: '🌙', label: 'Glowing Moon' },
      { id: 'rainbow', emoji: '🌈', label: 'Daytime Rainbow' },
      { id: 'snowman', emoji: '⛄', label: 'Snowman' },
      { id: 'tree', emoji: '🌳', label: 'Forest Tree' }
    ]
  },
  {
    id: 'logic_q15',
    clipKey: 'logic_q15',
    question: 'What should you carry to stay dry when rain falls from the clouds?',
    correctId: 'umbrella',
    choices: [
      { id: 'umbrella', emoji: '☂️', label: 'An Umbrella' },
      { id: 'sunglasses', emoji: '🕶️', label: 'Sunglasses' },
      { id: 'icecream', emoji: '🍦', label: 'Ice Cream Cone' },
      { id: 'pencil', emoji: '✏️', label: 'Wooden Pencil' }
    ]
  },
  {
    id: 'logic_q16',
    clipKey: 'sci_dino_horns',
    question: 'Count Trixie the Triceratops! How many horns does a Triceratops have on its face?',
    correctId: 'three',
    choices: [
      { id: 'three', emoji: '3️⃣', label: 'Three Horns' },
      { id: 'ten', emoji: '🔟', label: 'Ten Horns' },
      { id: 'zero', emoji: '0️⃣', label: 'Zero Horns' },
      { id: 'twenty', emoji: '🔢', label: 'Twenty Horns' }
    ]
  },
  {
    id: 'logic_q17',
    clipKey: 'sci_dino_food',
    question: 'What healthy food do gentle giant dinosaurs like Apatosaurus love to eat?',
    correctId: 'leaves',
    choices: [
      { id: 'leaves', emoji: '🌿', label: 'Tree Leaves & Ferns' },
      { id: 'burgers', emoji: '🍔', label: 'Cheeseburgers' },
      { id: 'rocks', emoji: '🪨', label: 'Heavy Boulders' },
      { id: 'cars', emoji: '🚗', label: 'Toy Cars' }
    ]
  },
  {
    id: 'logic_q18',
    clipKey: 'sci_crab_walk',
    question: 'How does Captain Crabby usually walk across the sandy beach?',
    correctId: 'sideways',
    choices: [
      { id: 'sideways', emoji: '🦀', label: 'Sideways Shuffle' },
      { id: 'flying', emoji: '🪽', label: 'Flying in Clouds' },
      { id: 'bicycle', emoji: '🚲', label: 'Riding a Bike' },
      { id: 'skate', emoji: '⛸️', label: 'Ice Skating' }
    ]
  },
  {
    id: 'logic_q19',
    clipKey: 'sci_ocean_fish',
    question: 'What helps colorful ocean fish breathe underwater in the Coral Sea?',
    correctId: 'gills',
    choices: [
      { id: 'gills', emoji: '🐠', label: 'Special Gills' },
      { id: 'wings', emoji: '🦅', label: 'Feather Wings' },
      { id: 'wheels', emoji: '🛞', label: 'Rubber Wheels' },
      { id: 'horns', emoji: '🦏', label: 'Nose Horns' }
    ]
  }
];

// =========================================================================
// CATEGORY 4: CREATIVITY (15 Exact-Read Color Mixing, Art & Music Questions!)
// =========================================================================
export const CREATIVITY_QUESTION_POOL = [
  {
    id: 'creat_q1',
    clipKey: 'creat_q1',
    question: '🔴 Red + 🟡 Yellow = ? What color do you get when you mix Red and Yellow paint?',
    correctId: 'orange',
    choices: [
      { id: 'orange', emoji: '🟠', label: 'Bright Orange' },
      { id: 'blue', emoji: '🔵', label: 'Deep Blue' },
      { id: 'purple', emoji: '🟣', label: 'Royal Purple' },
      { id: 'black', emoji: '⚫', label: 'Dark Black' }
    ]
  },
  {
    id: 'creat_q2',
    clipKey: 'creat_q2',
    question: '🔵 Blue + 🟡 Yellow = ? When you mix Blue and Yellow paint, what color does it make?',
    correctId: 'green',
    choices: [
      { id: 'green', emoji: '🟢', label: 'Fresh Green' },
      { id: 'red', emoji: '🔴', label: 'Bright Red' },
      { id: 'pink', emoji: '🩷', label: 'Soft Pink' },
      { id: 'brown', emoji: '🟤', label: 'Warm Brown' }
    ]
  },
  {
    id: 'creat_q3',
    clipKey: 'creat_q3',
    question: '🔴 Red + 🔵 Blue = ? Let’s mix Red and Blue paint! Which royal color do they make?',
    correctId: 'purple',
    choices: [
      { id: 'purple', emoji: '🟣', label: 'Royal Purple' },
      { id: 'yellow', emoji: '🟡', label: 'Sunny Yellow' },
      { id: 'green', emoji: '🟢', label: 'Leafy Green' },
      { id: 'white', emoji: '⚪', label: 'Pure White' }
    ]
  },
  {
    id: 'creat_q4',
    clipKey: 'creat_q4',
    question: '🔴 Red + ⚪ White = ? What soft color do you get when you mix Red with White paint?',
    correctId: 'pink',
    choices: [
      { id: 'pink', emoji: '🩷', label: 'Sweet Pink' },
      { id: 'green', emoji: '🟢', label: 'Dark Green' },
      { id: 'black', emoji: '⚫', label: 'Midnight Black' },
      { id: 'yellow', emoji: '🟡', label: 'Bright Yellow' }
    ]
  },
  {
    id: 'creat_q5',
    clipKey: 'creat_q5',
    question: '⚫ Black + ⚪ White = ? When you mix a drop of Black into White paint, what color do you get?',
    correctId: 'gray',
    choices: [
      { id: 'gray', emoji: '🩶', label: 'Silver Gray' },
      { id: 'red', emoji: '🔴', label: 'Ruby Red' },
      { id: 'orange', emoji: '🟠', label: 'Tangerine Orange' },
      { id: 'green', emoji: '🟢', label: 'Emerald Green' }
    ]
  },
  {
    id: 'creat_q6',
    clipKey: 'creat_q6',
    question: 'Which art tool has soft bristles that you dip into paint to paint a picture on canvas?',
    correctId: 'brush',
    choices: [
      { id: 'brush', emoji: '🖌️', label: 'Paintbrush' },
      { id: 'spoon', emoji: '🥄', label: 'Soup Spoon' },
      { id: 'key', emoji: '🔑', label: 'Metal Key' },
      { id: 'boot', emoji: '🥾', label: 'Hiking Boot' }
    ]
  },
  {
    id: 'creat_q7',
    clipKey: 'creat_q7',
    question: 'Which musical instrument has black and white keys that you press with your fingers?',
    correctId: 'piano',
    choices: [
      { id: 'piano', emoji: '🎹', label: 'Piano Keyboard' },
      { id: 'drum', emoji: '🥁', label: 'Marching Drum' },
      { id: 'bell', emoji: '🔔', label: 'Golden Bell' },
      { id: 'apple', emoji: '🍎', label: 'Red Apple' }
    ]
  },
  {
    id: 'creat_q8',
    clipKey: 'creat_q8',
    question: 'Which instrument do you tap with two wooden sticks to make a fun rhythm beat?',
    correctId: 'drum',
    choices: [
      { id: 'drum', emoji: '🥁', label: 'Rhythm Drum' },
      { id: 'violin', emoji: '🎻', label: 'String Violin' },
      { id: 'flute', emoji: '🪈', label: 'Wooden Flute' },
      { id: 'book', emoji: '📘', label: 'Story Book' }
    ]
  },
  {
    id: 'creat_q9',
    clipKey: 'creat_q9',
    question: 'Which instrument has six strings that you strum to play a campfire song?',
    correctId: 'guitar',
    choices: [
      { id: 'guitar', emoji: '🎸', label: 'Acoustic Guitar' },
      { id: 'trumpet', emoji: '🎺', label: 'Brass Trumpet' },
      { id: 'drum', emoji: '🥁', label: 'Snare Drum' },
      { id: 'hat', emoji: '🧢', label: 'Scout Cap' }
    ]
  },
  {
    id: 'creat_q10',
    clipKey: 'creat_q10',
    question: 'If you are painting a sunny daytime sky and the ocean, which color paint do you need most?',
    correctId: 'blue',
    choices: [
      { id: 'blue', emoji: '🔵', label: 'Bright Blue' },
      { id: 'brown', emoji: '🟤', label: 'Muddy Brown' },
      { id: 'black', emoji: '⚫', label: 'Dark Black' },
      { id: 'purple', emoji: '🟣', label: 'Deep Purple' }
    ]
  },
  {
    id: 'creat_q11',
    clipKey: 'creat_q11',
    question: 'If you are coloring leaves on a summer tree and meadow grass, which crayon should you pick?',
    correctId: 'green',
    choices: [
      { id: 'green', emoji: '🟢', label: 'Leafy Green' },
      { id: 'pink', emoji: '🩷', label: 'Bubblegum Pink' },
      { id: 'gray', emoji: '🩶', label: 'Stone Gray' },
      { id: 'blue', emoji: '🔵', label: 'Ocean Blue' }
    ]
  },
  {
    id: 'creat_q12',
    clipKey: 'creat_q12',
    question: 'Which tool do you use carefully to cut paper into fun craft shapes?',
    correctId: 'scissors',
    choices: [
      { id: 'scissors', emoji: '✂️', label: 'Craft Scissors' },
      { id: 'pillow', emoji: '🛏️', label: 'Soft Pillow' },
      { id: 'banana', emoji: '🍌', label: 'Yellow Banana' },
      { id: 'balloon', emoji: '🎈', label: 'Party Balloon' }
    ]
  },
  {
    id: 'creat_q13',
    clipKey: 'creat_q13',
    question: 'Look at a colorful Rainbow after the rain! What bright warm color is at the very top of a rainbow?',
    correctId: 'red',
    choices: [
      { id: 'red', emoji: '🔴', label: 'Bright Red' },
      { id: 'brown', emoji: '🟤', label: 'Dark Brown' },
      { id: 'black', emoji: '⚫', label: 'Coal Black' },
      { id: 'gray', emoji: '🩶', label: 'Cloudy Gray' }
    ]
  },
  {
    id: 'creat_q14',
    clipKey: 'creat_q14',
    question: 'If you are dressing up as a shiny King or Queen in a play, what do you wear on your head?',
    correctId: 'crown',
    choices: [
      { id: 'crown', emoji: '👑', label: 'Golden Crown' },
      { id: 'sock', emoji: '🧦', label: 'Warm Sock' },
      { id: 'glove', emoji: '🧤', label: 'Winter Mitten' },
      { id: 'shoe', emoji: '👟', label: 'Sneaker' }
    ]
  },
  {
    id: 'creat_q15',
    clipKey: 'creat_q15',
    question: 'Which creative gadget do you click to take a photo of your animal friends?',
    correctId: 'camera',
    choices: [
      { id: 'camera', emoji: '📷', label: 'Photo Camera' },
      { id: 'broom', emoji: '🧹', label: 'Wooden Broom' },
      { id: 'bucket', emoji: '🪣', label: 'Water Bucket' },
      { id: 'fork', emoji: '🍴', label: 'Dinner Fork' }
    ]
  }
];

// =========================================================================
// CATEGORY 5: SHAPE (15 Exact-Read Pure SVG Shapes & Real-World Geometry!)
// =========================================================================
export const SHAPE_SVG_ITEMS = [
  {
    id: 'red_star',
    label: 'Red Star',
    clipKey: 'ask_red_star',
    question: 'Can you find the bright Red Star?',
    svg: `<svg viewBox="0 0 100 100" width="64" height="64"><polygon points="50,6 63,36 95,39 71,61 78,93 50,76 22,93 29,61 5,39 37,36" fill="#ef4444" stroke="#b91c1c" stroke-width="5" stroke-linejoin="round"/></svg>`
  },
  {
    id: 'blue_circle',
    label: 'Blue Circle',
    clipKey: 'ask_blue_circle',
    question: 'Which one is the round Blue Circle?',
    svg: `<svg viewBox="0 0 100 100" width="64" height="64"><circle cx="50" cy="50" r="42" fill="#3b82f6" stroke="#1d4ed8" stroke-width="5"/></svg>`
  },
  {
    id: 'green_square',
    label: 'Green Square',
    clipKey: 'ask_green_square',
    question: 'Can you tap on the shiny Green Square?',
    svg: `<svg viewBox="0 0 100 100" width="64" height="64"><rect x="12" y="12" width="76" height="76" rx="10" fill="#22c55e" stroke="#15803d" stroke-width="5"/></svg>`
  },
  {
    id: 'yellow_triangle',
    label: 'Yellow Triangle',
    clipKey: 'ask_yellow_triangle',
    question: 'Do you see the sunny Yellow Triangle?',
    svg: `<svg viewBox="0 0 100 100" width="64" height="64"><polygon points="50,10 90,86 10,86" fill="#facc15" stroke="#ca8a04" stroke-width="5" stroke-linejoin="round"/></svg>`
  },
  {
    id: 'purple_heart',
    label: 'Purple Heart',
    clipKey: 'ask_purple_heart',
    question: 'Could you pick the lovely Purple Heart?',
    svg: `<svg viewBox="0 0 100 100" width="64" height="64"><path d="M50,86 C50,86 12,62 12,34 C12,19 24,10 37,10 C45,10 50,16 50,22 C50,16 55,10 63,10 C76,10 88,19 88,34 C88,62 50,86 50,86 Z" fill="#a855f7" stroke="#7e22ce" stroke-width="5" stroke-linejoin="round"/></svg>`
  },
  {
    id: 'orange_diamond',
    label: 'Orange Diamond',
    clipKey: 'ask_orange_diamond',
    question: 'Spot the shape! Which one is the Orange Diamond?',
    svg: `<svg viewBox="0 0 100 100" width="64" height="64"><polygon points="50,8 90,50 50,92 10,50" fill="#f97316" stroke="#c2410c" stroke-width="5" stroke-linejoin="round"/></svg>`
  },
  {
    id: 'blue_star',
    label: 'Blue Star',
    clipKey: 'ask_blue_star',
    question: 'Can you find the sparkling Blue Star?',
    svg: `<svg viewBox="0 0 100 100" width="64" height="64"><polygon points="50,6 63,36 95,39 71,61 78,93 50,76 22,93 29,61 5,39 37,36" fill="#3b82f6" stroke="#1d4ed8" stroke-width="5" stroke-linejoin="round"/></svg>`
  },
  {
    id: 'green_circle',
    label: 'Green Circle',
    clipKey: 'ask_green_circle',
    question: 'Where is the round Green Circle hiding?',
    svg: `<svg viewBox="0 0 100 100" width="64" height="64"><circle cx="50" cy="50" r="42" fill="#22c55e" stroke="#15803d" stroke-width="5"/></svg>`
  },
  {
    id: 'red_square',
    label: 'Red Square',
    clipKey: 'ask_red_square',
    question: 'Can you spot the bright Red Square?',
    svg: `<svg viewBox="0 0 100 100" width="64" height="64"><rect x="12" y="12" width="76" height="76" rx="10" fill="#ef4444" stroke="#b91c1c" stroke-width="5"/></svg>`
  },
  {
    id: 'purple_triangle',
    label: 'Purple Triangle',
    clipKey: 'ask_purple_triangle',
    question: 'Which one of these is the Purple Triangle?',
    svg: `<svg viewBox="0 0 100 100" width="64" height="64"><polygon points="50,10 90,86 10,86" fill="#a855f7" stroke="#7e22ce" stroke-width="5" stroke-linejoin="round"/></svg>`
  },
  {
    id: 'yellow_heart',
    label: 'Yellow Heart',
    clipKey: 'ask_yellow_heart',
    question: 'Can you tap the golden Yellow Heart?',
    svg: `<svg viewBox="0 0 100 100" width="64" height="64"><path d="M50,86 C50,86 12,62 12,34 C12,19 24,10 37,10 C45,10 50,16 50,22 C50,16 55,10 63,10 C76,10 88,19 88,34 C88,62 50,86 50,86 Z" fill="#facc15" stroke="#ca8a04" stroke-width="5" stroke-linejoin="round"/></svg>`
  },
  {
    id: 'pink_diamond',
    label: 'Pink Diamond',
    clipKey: 'ask_pink_diamond',
    question: 'Look at the shapes! Which one is the Pink Diamond?',
    svg: `<svg viewBox="0 0 100 100" width="64" height="64"><polygon points="50,8 90,50 50,92 10,50" fill="#ec4899" stroke="#be185d" stroke-width="5" stroke-linejoin="round"/></svg>`
  },
  // Real-World Shape Matching
  {
    id: 'real_pizza_triangle',
    label: 'Triangle',
    clipKey: 'shape_q13',
    question: 'A slice of delicious pizza 🍕 looks like which three-sided shape?',
    targetBaseId: 'yellow_triangle'
  },
  {
    id: 'real_wheel_circle',
    label: 'Circle',
    clipKey: 'shape_q14',
    question: 'A rolling bicycle wheel 🛞 and a full moon are round like which shape?',
    targetBaseId: 'blue_circle'
  },
  {
    id: 'real_frame_square',
    label: 'Square',
    clipKey: 'shape_q15',
    question: 'A window or picture frame 🖼️ with four equal sides is shaped like what?',
    targetBaseId: 'green_square'
  }
];

export const PHONICS_AZ = {
  A: 'Letter A... A is for Apple.',
  B: 'Letter B... B is for Bear.',
  C: 'Letter C... C is for Cat, and Cow.',
  D: 'Letter D... D is for Dog, Deer, and Duck.',
  E: 'Letter E... E is for Elephant.',
  F: 'Letter F... F is for Fox, and Fish.',
  G: 'Letter G... G is for Garden.',
  H: 'Letter H... H is for Horse, and Hat.',
  I: 'Letter I... I is for Island.',
  J: 'Letter J... J is for Jump.',
  K: 'Letter K... K is for Kite.',
  L: 'Letter L... L is for Leaf.',
  M: 'Letter M... M is for Moon.',
  N: 'Letter N... N is for Nest.',
  O: 'Letter O... O is for Orange.',
  P: 'Letter P... P is for Puppy.',
  Q: 'Letter Q... Q is for Queen Bee.',
  R: 'Letter R... R is for Rainbow.',
  S: 'Letter S... S is for Star, and Sun.',
  T: 'Letter T... T is for Tree, and Tent.',
  U: 'Letter U... U is for Umbrella.',
  V: 'Letter V... V is for Violin.',
  W: 'Letter W... W is for Water.',
  X: 'Letter X... X is for Xylophone.',
  Y: 'Letter Y... Y is for Yellow.',
  Z: 'Letter Z... Z is for Zebra!'
};

export const SCOUT_HATS = [
  { id: 'beret', name: 'Scout Beret', emoji: '🧢', starsNeeded: 0, desc: 'Classic Pramuka Scout Beret!' },
  { id: 'safari', name: 'Safari Ranger Hat', emoji: '🤠', starsNeeded: 2, desc: 'Wide-brim Safari Explorer Hat!' },
  { id: 'crown', name: 'Golden Star Crown', emoji: '👑', starsNeeded: 5, desc: 'Shiny Golden Crown for Super Scouts!' },
  { id: 'astro', name: 'Space Scout Helmet', emoji: '🚀', starsNeeded: 8, desc: 'Futuristic Space Ranger Visor!' },
  { id: 'dino', name: 'Dino Explorer Cap', emoji: '🦕', starsNeeded: 10, desc: 'Roaring Dino Spikes Ranger Cap!' }
];

// =========================================================================
// CATEGORY 6: KINDNESS & EMOTIONS (12 SEL & Empathy Questions)
// =========================================================================
export const EMOTIONS_QUESTION_POOL = [
  {
    id: 'emo_q1', clipKey: 'emo_q1', clueEmoji: '🎁',
    question: 'Look! Your friend gives you a yummy birthday surprise! How do you feel?',
    correctId: 'happy',
    choices: [
      { id: 'happy', emoji: '😄', label: 'Happy' },
      { id: 'angry', emoji: '😠', label: 'Angry' },
      { id: 'sleepy', emoji: '😴', label: 'Sleepy' },
      { id: 'scared', emoji: '😨', label: 'Scared' }
    ]
  },
  {
    id: 'emo_q2', clipKey: 'emo_q2', clueEmoji: '🍦',
    question: 'Oh no! Toby dropped his ice cream on the ground! How might Toby feel right now?',
    correctId: 'sad',
    choices: [
      { id: 'sad', emoji: '😢', label: 'Sad' },
      { id: 'happy', emoji: '😄', label: 'Happy' },
      { id: 'sleepy', emoji: '😴', label: 'Sleepy' },
      { id: 'excited', emoji: '🤩', label: 'Excited' }
    ]
  },
  {
    id: 'emo_q3', clipKey: 'emo_q3', clueEmoji: '⛈️',
    question: 'Boom! Loud thunder claps outside the tent at night! Which face shows feeling scared?',
    correctId: 'scared',
    choices: [
      { id: 'scared', emoji: '😨', label: 'Scared' },
      { id: 'laughing', emoji: '😂', label: 'Laughing' },
      { id: 'sleepy', emoji: '😴', label: 'Sleepy' },
      { id: 'silly', emoji: '😜', label: 'Silly' }
    ]
  },
  {
    id: 'emo_q4', clipKey: 'emo_q4', clueEmoji: '🎉',
    question: 'Wow! A giant balloon pops out of a magic box! Which face shows feeling surprised?',
    correctId: 'surprised',
    choices: [
      { id: 'surprised', emoji: '😲', label: 'Surprised' },
      { id: 'angry', emoji: '😠', label: 'Angry' },
      { id: 'sleepy', emoji: '😴', label: 'Sleepy' },
      { id: 'sad', emoji: '😢', label: 'Sad' }
    ]
  },
  {
    id: 'emo_q5', clipKey: 'emo_q5', clueEmoji: '🌙',
    question: 'After a long day hiking Scout Island, you start yawning! How do you feel?',
    correctId: 'sleepy',
    choices: [
      { id: 'sleepy', emoji: '😴', label: 'Sleepy' },
      { id: 'angry', emoji: '😠', label: 'Angry' },
      { id: 'excited', emoji: '🤩', label: 'Wide Awake' },
      { id: 'surprised', emoji: '😲', label: 'Surprised' }
    ]
  },
  {
    id: 'emo_q6', clipKey: 'emo_q6', clueEmoji: '🧱',
    question: 'Someone knocked down your tall block tower! Which face shows feeling angry?',
    correctId: 'angry',
    choices: [
      { id: 'angry', emoji: '😠', label: 'Angry' },
      { id: 'happy', emoji: '😄', label: 'Happy' },
      { id: 'love', emoji: '🥰', label: 'Loving' },
      { id: 'sleepy', emoji: '😴', label: 'Sleepy' }
    ]
  },
  {
    id: 'emo_q7', clipKey: 'emo_q7', clueEmoji: '🩹',
    question: 'Your friend fell while running and feels sad! What does a kind Little Scout do?',
    correctId: 'help',
    choices: [
      { id: 'help', emoji: '🤝', label: 'Help & Comfort' },
      { id: 'laugh', emoji: '😝', label: 'Laugh at Them' },
      { id: 'run', emoji: '🏃', label: 'Run Away' },
      { id: 'hide', emoji: '🙈', label: 'Hide Behind Tree' }
    ]
  },
  {
    id: 'emo_q8', clipKey: 'emo_q8', clueEmoji: '🧸',
    question: 'You have two fun toy trucks and Foxy has none! What is the kindest thing to do?',
    correctId: 'share',
    choices: [
      { id: 'share', emoji: '🤗', label: 'Share One Toy' },
      { id: 'grab', emoji: '😤', label: 'Keep Both Away' },
      { id: 'throw', emoji: '🤾', label: 'Throw It Far' },
      { id: 'yell', emoji: '🗣️', label: 'Shout No!' }
    ]
  },
  {
    id: 'emo_q9', clipKey: 'emo_q9', clueEmoji: '🎀',
    question: 'Grandma hands you a warm cookie! What polite magic words should you say?',
    correctId: 'thanks',
    choices: [
      { id: 'thanks', emoji: '🙏', label: 'Thank You!' },
      { id: 'mine', emoji: '😠', label: 'Give Me More!' },
      { id: 'bye', emoji: '🚪', label: 'Go Away!' },
      { id: 'sleep', emoji: '😴', label: 'Snore Loudly' }
    ]
  },
  {
    id: 'emo_q10', clipKey: 'emo_q10', clueEmoji: '🪴',
    question: 'Oops! You accidentally bumped a friend while playing! What kind words should you say?',
    correctId: 'sorry',
    choices: [
      { id: 'sorry', emoji: '💐', label: "I'm Sorry!" },
      { id: 'haha', emoji: '😜', label: 'Haha Too Bad!' },
      { id: 'roar', emoji: '🦁', label: 'Roar Loudly' },
      { id: 'ignore', emoji: '🙄', label: 'Look Away' }
    ]
  },
  {
    id: 'emo_q11', clipKey: 'emo_q11', clueEmoji: '😤',
    question: 'When you feel upset or angry, what is a calm Scout trick to feel better?',
    correctId: 'breathe',
    choices: [
      { id: 'breathe', emoji: '🌬️', label: 'Take Deep Breaths' },
      { id: 'kick', emoji: '🦶', label: 'Kick the Door' },
      { id: 'scream', emoji: '📢', label: 'Scream Loudly' },
      { id: 'break', emoji: '💥', label: 'Break Toys' }
    ]
  },
  {
    id: 'emo_q12', clipKey: 'emo_q12', clueEmoji: '🗑️',
    question: 'A good Scout protects the forest! What should you do with an empty juice wrapper?',
    correctId: 'bin',
    choices: [
      { id: 'bin', emoji: '🚮', label: 'Put in Trash Bin' },
      { id: 'grass', emoji: '🌿', label: 'Drop on Grass' },
      { id: 'pond', emoji: '💧', label: 'Toss in Pond' },
      { id: 'tree', emoji: '🌳', label: 'Stick on Tree' }
    ]
  }
];

// =========================================================================
// CATEGORY 7: DAILY HABITS & SAFETY (12 Health & Safety Questions)
// =========================================================================
export const HABITS_QUESTION_POOL = [
  {
    id: 'hab_q1', clipKey: 'hab_q1', clueEmoji: '🧼',
    question: 'You just finished playing in the muddy garden! What should you do before eating lunch?',
    correctId: 'wash',
    choices: [
      { id: 'wash', emoji: '🧼', label: 'Wash Hands with Soap' },
      { id: 'hat', emoji: '🎩', label: 'Put on a Top Hat' },
      { id: 'nap', emoji: '🛋️', label: 'Sit on the Couch' },
      { id: 'paint', emoji: '🎨', label: 'Touch More Paint' }
    ]
  },
  {
    id: 'hab_q2', clipKey: 'hab_q2', clueEmoji: '🦷',
    question: 'It is bedtime! What should we use every morning and night to keep our teeth sparkly clean?',
    correctId: 'brush',
    choices: [
      { id: 'brush', emoji: '🪥', label: 'Toothbrush & Paste' },
      { id: 'spoon', emoji: '🥄', label: 'Soup Spoon' },
      { id: 'crayon', emoji: '🖍️', label: 'Wax Crayon' },
      { id: 'comb', emoji: '🪮', label: 'Hair Comb' }
    ]
  },
  {
    id: 'hab_q3', clipKey: 'hab_q3', clueEmoji: '🚲',
    question: 'Time to ride your bicycle! What safety gear must you wear on your head?',
    correctId: 'helmet',
    choices: [
      { id: 'helmet', emoji: '🪖', label: 'Safety Helmet' },
      { id: 'crown', emoji: '👑', label: 'Paper Crown' },
      { id: 'scarf', emoji: '🧣', label: 'Winter Scarf' },
      { id: 'pillow', emoji: '🛏️', label: 'Soft Pillow' }
    ]
  },
  {
    id: 'hab_q4', clipKey: 'hab_q4', clueEmoji: '🚦',
    question: 'You want to cross the street with Mom or Dad! What should you always do first?',
    correctId: 'look',
    choices: [
      { id: 'look', emoji: '👀', label: 'Stop & Look Both Ways' },
      { id: 'close', emoji: '😌', label: 'Close Both Eyes' },
      { id: 'sprint', emoji: '💨', label: 'Run Fast Blindly' },
      { id: 'hop', emoji: '🦘', label: 'Hop Backwards' }
    ]
  },
  {
    id: 'hab_q5', clipKey: 'hab_q5', clueEmoji: '☔',
    question: 'Look outside! Raindrops are falling everywhere! What should a smart Scout wear?',
    correctId: 'raincoat',
    choices: [
      { id: 'raincoat', emoji: '🧥', label: 'Raincoat & Boots' },
      { id: 'swim', emoji: '🩳', label: 'Swim Shorts' },
      { id: 'pajamas', emoji: '🛌', label: 'Bedtime Pajamas' },
      { id: 'sandals', emoji: '🩴', label: 'Flip-Flops' }
    ]
  },
  {
    id: 'hab_q6', clipKey: 'hab_q6', clueEmoji: '🥦',
    question: 'Which healthy snack gives you strong muscles and energy to explore Scout Island?',
    correctId: 'veggies',
    choices: [
      { id: 'veggies', emoji: '🥕', label: 'Carrots & Fruits' },
      { id: 'candy', emoji: '🍭', label: 'Ten Lollipops' },
      { id: 'soda', emoji: '🥤', label: 'Five Sodas' },
      { id: 'cake', emoji: '🎂', label: 'Only Frosting' }
    ]
  },
  {
    id: 'hab_q7', clipKey: 'hab_q7', clueEmoji: '🔥',
    question: 'Look at the glowing campfire! Which rule keeps Little Scouts safe around fire?',
    correctId: 'safe_dist',
    choices: [
      { id: 'safe_dist', emoji: '🛑', label: 'Stay Back with Adults' },
      { id: 'touch', emoji: '🖐️', label: 'Touch Bright Flames' },
      { id: 'jump', emoji: '🤸', label: 'Jump Over Fire' },
      { id: 'throw', emoji: '🧸', label: 'Toss Toys Inside' }
    ]
  },
  {
    id: 'hab_q8', clipKey: 'hab_q8', clueEmoji: '🚗',
    question: 'Whenever you sit inside a car for a road trip, what must click safely across you?',
    correctId: 'seatbelt',
    choices: [
      { id: 'seatbelt', emoji: '💺', label: 'Click Seatbelt!' },
      { id: 'stand', emoji: '🧍', label: 'Stand on Seat' },
      { id: 'window', emoji: '🪟', label: 'Lean Out Window' },
      { id: 'open', emoji: '🚪', label: 'Open Door' }
    ]
  },
  {
    id: 'hab_q9', clipKey: 'hab_q9', clueEmoji: '☀️',
    question: 'The bright sunshine is super hot at Coral Beach! What helps protect your eyes and skin?',
    correctId: 'sunhat',
    choices: [
      { id: 'sunhat', emoji: '👒', label: 'Sun Hat & Water' },
      { id: 'coat', emoji: '🧥', label: 'Heavy Winter Coat' },
      { id: 'boots', emoji: '🥾', label: 'Snow Boots' },
      { id: 'blanket', emoji: '🛌', label: 'Wool Blanket' }
    ]
  },
  {
    id: 'hab_q10', clipKey: 'hab_q10', clueEmoji: '🧩',
    question: 'Playtime is over and toys are all over the floor! What should a helpful Scout do?',
    correctId: 'tidy',
    choices: [
      { id: 'tidy', emoji: '🧺', label: 'Put Toys in Basket' },
      { id: 'kick', emoji: '🥾', label: 'Kick Under Bed' },
      { id: 'leave', emoji: '🙈', label: 'Leave Mess Forever' },
      { id: 'spill', emoji: '🪣', label: 'Dump More Out' }
    ]
  },
  {
    id: 'hab_q11', clipKey: 'hab_q11', clueEmoji: '💧',
    question: 'You feel thirsty after running in Safari Meadow! What is the healthiest drink for kids?',
    correctId: 'water',
    choices: [
      { id: 'water', emoji: '🚰', label: 'Fresh Clean Water' },
      { id: 'coffee', emoji: '☕', label: 'Strong Coffee' },
      { id: 'chili', emoji: '🌶️', label: 'Hot Chili Sauce' },
      { id: 'paint', emoji: '🎨', label: 'Paint Water' }
    ]
  },
  {
    id: 'hab_q12', clipKey: 'hab_q12', clueEmoji: '🌙',
    question: 'Stars are twinkling outside and it is time for bed! How can we grow tall and healthy?',
    correctId: 'sleep',
    choices: [
      { id: 'sleep', emoji: '🛏️', label: 'Sleep Early & Rest' },
      { id: 'drum', emoji: '🥁', label: 'Bang Drums All Night' },
      { id: 'candy', emoji: '🍫', label: 'Eat Candy at Midnight' },
      { id: 'tv', emoji: '📺', label: 'Watch TV Til Dawn' }
    ]
  }
];

// =========================================================================
// CATEGORY 8: OPPOSITES & EVERYDAY WORDS (14 Visual Vocabulary Questions)
// =========================================================================
export const OPPOSITES_QUESTION_POOL = [
  {
    id: 'opp_q1', clipKey: 'opp_q1', clueEmoji: '🐘', clueWord: 'BIG',
    question: 'An elephant is very BIG! Which animal is the opposite... tiny and SMALL?',
    correctId: 'mouse',
    choices: [
      { id: 'mouse', emoji: '🐭', label: 'Small Mouse' },
      { id: 'whale', emoji: '🐋', label: 'Giant Whale' },
      { id: 'dino', emoji: '🦕', label: 'Tall Dino' },
      { id: 'bus', emoji: '🚌', label: 'Big Bus' }
    ]
  },
  {
    id: 'opp_q2', clipKey: 'opp_q2', clueEmoji: '🔥', clueWord: 'HOT',
    question: 'A campfire is HOT! Which one is the opposite... icy COLD?',
    correctId: 'snowman',
    choices: [
      { id: 'snowman', emoji: '⛄', label: 'Icy Snowman' },
      { id: 'sun', emoji: '☀️', label: 'Hot Sun' },
      { id: 'soup', emoji: '🍲', label: 'Hot Soup' },
      { id: 'candle', emoji: '🕯️', label: 'Warm Candle' }
    ]
  },
  {
    id: 'opp_q3', clipKey: 'opp_q3', clueEmoji: '🌞', clueWord: 'DAY',
    question: 'Bright sunshine means DAYTIME! Which picture shows the opposite... NIGHT?',
    correctId: 'night',
    choices: [
      { id: 'night', emoji: '🌙', label: 'Moon & Night' },
      { id: 'rainbow', emoji: '🌈', label: 'Sunny Rainbow' },
      { id: 'sunflower', emoji: '🌻', label: 'Sunflower' },
      { id: 'beach', emoji: '🏖️', label: 'Sunny Beach' }
    ]
  },
  {
    id: 'opp_q4', clipKey: 'opp_q4', clueEmoji: '🐆', clueWord: 'FAST',
    question: 'A cheetah runs super FAST! Which animal moves the opposite... very SLOW?',
    correctId: 'snail',
    choices: [
      { id: 'snail', emoji: '🐌', label: 'Slow Snail' },
      { id: 'rocket', emoji: '🚀', label: 'Zoom Rocket' },
      { id: 'plane', emoji: '✈️', label: 'Fast Jet' },
      { id: 'racecar', emoji: '🏎️', label: 'Race Car' }
    ]
  },
  {
    id: 'opp_q5', clipKey: 'opp_q5', clueEmoji: '🦒', clueWord: 'TALL',
    question: 'Longneck the giraffe is TALL! Which one is the opposite... SHORT near the ground?',
    correctId: 'mushroom',
    choices: [
      { id: 'mushroom', emoji: '🍄', label: 'Short Mushroom' },
      { id: 'skyscraper', emoji: '🏙️', label: 'Tall Tower' },
      { id: 'pine', emoji: '🌲', label: 'Tall Pine' },
      { id: 'ladder', emoji: '🪜', label: 'Long Ladder' }
    ]
  },
  {
    id: 'opp_q6', clipKey: 'opp_q6', clueEmoji: '🎈', clueWord: 'UP',
    question: 'The red balloon floats UP in the sky! Which arrow points the opposite... DOWN?',
    correctId: 'down',
    choices: [
      { id: 'down', emoji: '⬇️', label: 'Arrow Down' },
      { id: 'up', emoji: '⬆️', label: 'Arrow Up' },
      { id: 'kite', emoji: '🪁', label: 'Flying Kite' },
      { id: 'bird', emoji: '🦅', label: 'High Eagle' }
    ]
  },
  {
    id: 'opp_q7', clipKey: 'opp_q7', clueEmoji: '🐳', clueWord: 'WET',
    question: 'Splashing in ocean waves makes you WET! What cozy thing helps make you DRY?',
    correctId: 'towel',
    choices: [
      { id: 'towel', emoji: '🏖️', label: 'Sun & Dry Towel' },
      { id: 'shower', emoji: '🚿', label: 'Shower Water' },
      { id: 'rain', emoji: '🌧️', label: 'Rain Cloud' },
      { id: 'hose', emoji: '💦', label: 'Water Splash' }
    ]
  },
  {
    id: 'opp_q8', clipKey: 'opp_q8', clueEmoji: '😄', clueWord: 'HAPPY',
    question: 'Smiling big means HAPPY! Which face shows the opposite feeling... SAD?',
    correctId: 'sad',
    choices: [
      { id: 'sad', emoji: '😢', label: 'Sad Face' },
      { id: 'grin', emoji: '😁', label: 'Big Grin' },
      { id: 'party', emoji: '🥳', label: 'Party Face' },
      { id: 'heart', emoji: '😍', label: 'Heart Eyes' }
    ]
  },
  {
    id: 'opp_q9', clipKey: 'opp_q9', clueEmoji: '🚒',
    question: 'Who is the brave community helper who drives a red truck and puts out fires?',
    correctId: 'firefighter',
    choices: [
      { id: 'firefighter', emoji: '🧑‍🚒', label: 'Firefighter' },
      { id: 'baker', emoji: '🧑‍🍳', label: 'Chef Baker' },
      { id: 'artist', emoji: '🧑‍🎨', label: 'Painter' },
      { id: 'pilot', emoji: '🧑‍✈️', label: 'Pilot' }
    ]
  },
  {
    id: 'opp_q10', clipKey: 'opp_q10', clueEmoji: '🩺',
    question: 'Who helps check your heartbeat and makes you feel better when you are sick?',
    correctId: 'doctor',
    choices: [
      { id: 'doctor', emoji: '🧑‍⚕️', label: 'Doctor' },
      { id: 'farmer', emoji: '🧑‍🌾', label: 'Farmer' },
      { id: 'singer', emoji: '🧑‍🎤', label: 'Pop Singer' },
      { id: 'astro', emoji: '🧑‍🚀', label: 'Astronaut' }
    ]
  },
  {
    id: 'opp_q11', clipKey: 'opp_q11', clueEmoji: '👂',
    question: 'Which part of your body do you use to listen to birds singing and music playing?',
    correctId: 'ears',
    choices: [
      { id: 'ears', emoji: '👂', label: 'Two Ears' },
      { id: 'nose', emoji: '👃', label: 'Nose' },
      { id: 'foot', emoji: '🦶', label: 'Foot' },
      { id: 'hand', emoji: '✋', label: 'Hand' }
    ]
  },
  {
    id: 'opp_q12', clipKey: 'opp_q12', clueEmoji: '👃',
    question: 'Which part of your face helps you smell sweet flowers and yummy cookies?',
    correctId: 'nose',
    choices: [
      { id: 'nose', emoji: '👃', label: 'Your Nose' },
      { id: 'eye', emoji: '👁️', label: 'Eye' },
      { id: 'ear', emoji: '👂', label: 'Ear' },
      { id: 'knee', emoji: '🦵', label: 'Leg' }
    ]
  },
  {
    id: 'opp_q13', clipKey: 'opp_q13', clueEmoji: '🚂',
    question: 'Choo-choo! Which long vehicle rides on steel tracks across mountains and towns?',
    correctId: 'train',
    choices: [
      { id: 'train', emoji: '🚆', label: 'Train' },
      { id: 'boat', emoji: '⛵', label: 'Sailboat' },
      { id: 'heli', emoji: '🚁', label: 'Helicopter' },
      { id: 'bike', emoji: '🚲', label: 'Bicycle' }
    ]
  },
  {
    id: 'opp_q14', clipKey: 'opp_q14', clueEmoji: '🧁',
    question: 'Who wears a tall white hat in the kitchen to bake yummy bread and cupcakes?',
    correctId: 'chef',
    choices: [
      { id: 'chef', emoji: '🧑‍🍳', label: 'Chef' },
      { id: 'police', emoji: '👮', label: 'Police Officer' },
      { id: 'diver', emoji: '🤿', label: 'Scuba Diver' },
      { id: 'builder', emoji: '👷', label: 'Builder' }
    ]
  }
];

// =========================================================================
// CATEGORY 9: SOUNDS & RHYTHM (12 Live Musical & Animal Sound Challenges)
// =========================================================================
export const SOUNDS_QUESTION_POOL = [
  {
    id: 'snd_q1', clipKey: 'snd_q1', soundType: 'high_note',
    question: 'Tap Play Sound and listen closely! Was that chime a HIGH squeaky note, or a LOW deep note?',
    correctId: 'high',
    choices: [
      { id: 'high', emoji: '🐤', label: 'High Bright Note' },
      { id: 'low', emoji: '🐻', label: 'Low Deep Note' },
      { id: 'drum', emoji: '🥁', label: 'Drum Crash' },
      { id: 'silent', emoji: '🤫', label: 'Quiet Whisper' }
    ]
  },
  {
    id: 'snd_q2', clipKey: 'snd_q2', soundType: 'low_note',
    question: 'Listen to the mystery sound! Does it sound like a deep LOW tuba note, or a tiny high whistle?',
    correctId: 'low',
    choices: [
      { id: 'low', emoji: '🐘', label: 'Low Deep Note' },
      { id: 'high', emoji: '🐦', label: 'High Chirp Note' },
      { id: 'bell', emoji: '🔔', label: 'Tiny Bell' },
      { id: 'clap', emoji: '👏', label: 'Hand Clap' }
    ]
  },
  {
    id: 'snd_q3', clipKey: 'snd_q3', soundType: 'fast_beat',
    question: 'Listen to this rhythm beat! Is the music tapping FAST like a hopping bunny, or super slow?',
    correctId: 'fast',
    choices: [
      { id: 'fast', emoji: '🐇', label: 'Fast Beat!' },
      { id: 'slow', emoji: '🐢', label: 'Slow Beat' },
      { id: 'one', emoji: '1️⃣', label: 'Only One Note' },
      { id: 'snore', emoji: '😴', label: 'Sleeping Snore' }
    ]
  },
  {
    id: 'snd_q4', clipKey: 'snd_q4', soundType: 'slow_beat',
    question: 'Listen calmly to these taps! Is this rhythm beat FAST or SLOW like a sleepy turtle?',
    correctId: 'slow',
    choices: [
      { id: 'slow', emoji: '🐢', label: 'Slow Steady Beat' },
      { id: 'fast', emoji: '🐆', label: 'Super Fast Beat' },
      { id: 'high', emoji: '🚨', label: 'Siren Alarm' },
      { id: 'buzz', emoji: '🐝', label: 'Buzzing Bee' }
    ]
  },
  {
    id: 'snd_q5', clipKey: 'snd_q5', soundType: 'up_scale',
    question: 'Listen to the five xylophone notes! Are the notes climbing UP higher, or going DOWN?',
    correctId: 'up',
    choices: [
      { id: 'up', emoji: '🪜', label: 'Climbing UP!' },
      { id: 'down', emoji: '🛝', label: 'Sliding Down' },
      { id: 'same', emoji: '➖', label: 'Same Flat Note' },
      { id: 'stop', emoji: '🛑', label: 'Silent Stop' }
    ]
  },
  {
    id: 'snd_q6', clipKey: 'snd_q6', soundType: 'down_scale',
    question: 'Hear the xylophone melody! Are the notes sliding DOWN the slide, or climbing UP?',
    correctId: 'down',
    choices: [
      { id: 'down', emoji: '🛝', label: 'Sliding DOWN!' },
      { id: 'up', emoji: '🚀', label: 'Going Up!' },
      { id: 'same', emoji: '➖', label: 'Only One Note' },
      { id: 'loud', emoji: '📢', label: 'Thunder Boom' }
    ]
  },
  {
    id: 'snd_q7', clipKey: 'snd_q7', soundType: null,
    question: 'Listen! "Moooo! Moooo!" Which meadow friend makes that happy sound?',
    correctId: 'cow',
    choices: [
      { id: 'cow', emoji: '🐮', label: 'Daisy the Cow' },
      { id: 'duck', emoji: '🦆', label: 'Pond Duck' },
      { id: 'cat', emoji: '🐱', label: 'Kitty Cat' },
      { id: 'bee', emoji: '🐝', label: 'Honey Bee' }
    ]
  },
  {
    id: 'snd_q8', clipKey: 'snd_q8', soundType: null,
    question: 'Listen! "Quack, quack, quack!" Who is splashing in the pond making that sound?',
    correctId: 'duck',
    choices: [
      { id: 'duck', emoji: '🦆', label: 'Ducky the Duck' },
      { id: 'horse', emoji: '🐴', label: 'Horse' },
      { id: 'dog', emoji: '🐶', label: 'Puppy' },
      { id: 'frog', emoji: '🐸', label: 'Green Frog' }
    ]
  },
  {
    id: 'snd_q9', clipKey: 'snd_q9', soundType: null,
    question: 'Listen! "Woof, woof, arf!" Which loyal pet loves barking hello to you?',
    correctId: 'dog',
    choices: [
      { id: 'dog', emoji: '🐶', label: 'Toby the Puppy' },
      { id: 'cow', emoji: '🐮', label: 'Meadow Cow' },
      { id: 'fish', emoji: '🐠', label: 'Ocean Fish' },
      { id: 'owl', emoji: '🦉', label: 'Night Owl' }
    ]
  },
  {
    id: 'snd_q10', clipKey: 'snd_q10', soundType: null,
    question: 'Listen! "Meow! Purr!" Which furry animal purrs softly when petted?',
    correctId: 'cat',
    choices: [
      { id: 'cat', emoji: '🐱', label: 'Cute Cat' },
      { id: 'duck', emoji: '🦆', label: 'Duck' },
      { id: 'rooster', emoji: '🐓', label: 'Rooster' },
      { id: 'sheep', emoji: '🐑', label: 'Sheep' }
    ]
  },
  {
    id: 'snd_q11', clipKey: 'snd_q11', soundType: null,
    question: 'Listen! "Ribbit, ribbit! Croak!" Who hops on green lilypads and says ribbit?',
    correctId: 'frog',
    choices: [
      { id: 'frog', emoji: '🐸', label: 'Green Frog' },
      { id: 'fox', emoji: '🦊', label: 'Red Fox' },
      { id: 'elephant', emoji: '🐘', label: 'Elephant' },
      { id: 'crab', emoji: '🦀', label: 'Beach Crab' }
    ]
  },
  {
    id: 'snd_q12', clipKey: 'snd_q12', soundType: null,
    question: 'Listen! "Hoo-hoo! Hoo-hoo!" Which wise bird hoots high up in a tree at night?',
    correctId: 'owl',
    choices: [
      { id: 'owl', emoji: '🦉', label: 'Wise Owl' },
      { id: 'bee', emoji: '🐝', label: 'Busy Bee' },
      { id: 'pig', emoji: '🐷', label: 'Pink Pig' },
      { id: 'dog', emoji: '🐶', label: 'Puppy' }
    ]
  }
];

// =========================================================================
// CATEGORY 10: MEMORY & SHADOWS (6 Silhouette Reveals + 6 3-Second Flash Games)
// =========================================================================
export const MEMORY_QUESTION_POOL = [
  {
    id: 'mem_q1', clipKey: 'mem_q1', mode: 'shadow', shadowEmoji: '🐘',
    question: 'Shadow Mystery! Look at that long trunk and big ears! Who is hiding in the shadow?',
    correctId: 'elephant',
    choices: [
      { id: 'elephant', emoji: '🐘', label: 'Elephant' },
      { id: 'rabbit', emoji: '🐰', label: 'Rabbit' },
      { id: 'fish', emoji: '🐠', label: 'Fish' },
      { id: 'turtle', emoji: '🐢', label: 'Turtle' }
    ]
  },
  {
    id: 'mem_q2', clipKey: 'mem_q2', mode: 'shadow', shadowEmoji: '🦒',
    question: 'Look at that super long neck! Which safari animal matches this shadow?',
    correctId: 'giraffe',
    choices: [
      { id: 'giraffe', emoji: '🦒', label: 'Giraffe' },
      { id: 'frog', emoji: '🐸', label: 'Frog' },
      { id: 'crab', emoji: '🦀', label: 'Crab' },
      { id: 'duck', emoji: '🦆', label: 'Duck' }
    ]
  },
  {
    id: 'mem_q3', clipKey: 'mem_q3', mode: 'shadow', shadowEmoji: '🦋',
    question: 'Ooh, look at those two pretty wings! What gentle flyer is hiding in this shadow?',
    correctId: 'butterfly',
    choices: [
      { id: 'butterfly', emoji: '🦋', label: 'Butterfly' },
      { id: 'snake', emoji: '🐍', label: 'Snake' },
      { id: 'car', emoji: '🚗', label: 'Car' },
      { id: 'apple', emoji: '🍎', label: 'Apple' }
    ]
  },
  {
    id: 'mem_q4', clipKey: 'mem_q4', mode: 'shadow', shadowEmoji: '🦕',
    question: 'Look at that long dinosaur tail and neck! Who is hiding on Dino Island?',
    correctId: 'dino',
    choices: [
      { id: 'dino', emoji: '🦕', label: 'Dinosaur' },
      { id: 'cat', emoji: '🐱', label: 'Cat' },
      { id: 'bee', emoji: '🐝', label: 'Bee' },
      { id: 'star', emoji: '⭐', label: 'Star' }
    ]
  },
  {
    id: 'mem_q5', clipKey: 'mem_q5', mode: 'shadow', shadowEmoji: '🦀',
    question: 'Look at those snappy claws! Which beach creature makes this shadow?',
    correctId: 'crab',
    choices: [
      { id: 'crab', emoji: '🦀', label: 'Beach Crab' },
      { id: 'horse', emoji: '🐴', label: 'Horse' },
      { id: 'banana', emoji: '🍌', label: 'Banana' },
      { id: 'rocket', emoji: '🚀', label: 'Rocket' }
    ]
  },
  {
    id: 'mem_q6', clipKey: 'mem_q6', mode: 'shadow', shadowEmoji: '🚀',
    question: 'Look closely at the pointed nose and fins! What flies into space in this shadow?',
    correctId: 'rocket',
    choices: [
      { id: 'rocket', emoji: '🚀', label: 'Space Rocket' },
      { id: 'boat', emoji: '⛵', label: 'Sailboat' },
      { id: 'hat', emoji: '👒', label: 'Sun Hat' },
      { id: 'tree', emoji: '🌳', label: 'Tree' }
    ]
  },
  {
    id: 'mem_q7', clipKey: 'mem_q7', mode: 'flash',
    flashItems: [
      { id: 'apple', emoji: '🍎', label: 'Apple' },
      { id: 'banana', emoji: '🍌', label: 'Banana' },
      { id: 'grape', emoji: '🍇', label: 'Grapes' }
    ],
    missingIndex: 1,
    correctId: 'banana',
    question: 'Watch closely! Remember all 3 fruits before one hides! Which fruit disappeared?',
    choices: [
      { id: 'banana', emoji: '🍌', label: 'Banana' },
      { id: 'orange', emoji: '🍊', label: 'Orange' },
      { id: 'pear', emoji: '🍐', label: 'Pear' },
      { id: 'melon', emoji: '🍉', label: 'Watermelon' }
    ]
  },
  {
    id: 'mem_q8', clipKey: 'mem_q8', mode: 'flash',
    flashItems: [
      { id: 'fox', emoji: '🦊', label: 'Fox' },
      { id: 'dog', emoji: '🐶', label: 'Puppy' },
      { id: 'deer', emoji: '🦌', label: 'Deer' }
    ],
    missingIndex: 0,
    correctId: 'fox',
    question: 'Watch the 3 Scout friends! Which animal friend hid behind the mystery box?',
    choices: [
      { id: 'fox', emoji: '🦊', label: 'Red Fox' },
      { id: 'lion', emoji: '🦁', label: 'Lion' },
      { id: 'panda', emoji: '🐼', label: 'Panda' },
      { id: 'frog', emoji: '🐸', label: 'Frog' }
    ]
  },
  {
    id: 'mem_q9', clipKey: 'mem_q9', mode: 'flash',
    flashItems: [
      { id: 'star', emoji: '⭐', label: 'Star' },
      { id: 'moon', emoji: '🌙', label: 'Moon' },
      { id: 'sun', emoji: '🌞', label: 'Sun' }
    ],
    missingIndex: 2,
    correctId: 'sun',
    question: 'Remember these 3 sky treasures! Which bright one disappeared?',
    choices: [
      { id: 'sun', emoji: '🌞', label: 'Bright Sun' },
      { id: 'cloud', emoji: '☁️', label: 'White Cloud' },
      { id: 'rainbow', emoji: '🌈', label: 'Rainbow' },
      { id: 'bolt', emoji: '⚡', label: 'Lightning' }
    ]
  },
  {
    id: 'mem_q10', clipKey: 'mem_q10', mode: 'flash',
    flashItems: [
      { id: 'tent', emoji: '⛺', label: 'Tent' },
      { id: 'compass', emoji: '🧭', label: 'Compass' },
      { id: 'backpack', emoji: '🎒', label: 'Backpack' }
    ],
    missingIndex: 1,
    correctId: 'compass',
    question: 'Remember our 3 Scout camp gear items! Which one vanished behind the question mark?',
    choices: [
      { id: 'compass', emoji: '🧭', label: 'Compass' },
      { id: 'bicycle', emoji: '🚲', label: 'Bicycle' },
      { id: 'guitar', emoji: '🎸', label: 'Guitar' },
      { id: 'camera', emoji: '📷', label: 'Camera' }
    ]
  },
  {
    id: 'mem_q11', clipKey: 'mem_q11', mode: 'flash',
    flashItems: [
      { id: 'whale', emoji: '🐋', label: 'Whale' },
      { id: 'crab', emoji: '🦀', label: 'Crab' },
      { id: 'turtle', emoji: '🐢', label: 'Turtle' }
    ],
    missingIndex: 2,
    correctId: 'turtle',
    question: 'Look at the 3 sea friends! Can you remember which friend hid away?',
    choices: [
      { id: 'turtle', emoji: '🐢', label: 'Sea Turtle' },
      { id: 'octopus', emoji: '🐙', label: 'Octopus' },
      { id: 'shark', emoji: '🦈', label: 'Shark' },
      { id: 'dolphin', emoji: '🐬', label: 'Dolphin' }
    ]
  },
  {
    id: 'mem_q12', clipKey: 'mem_q12', mode: 'flash',
    flashItems: [
      { id: 'drum', emoji: '🥁', label: 'Drum' },
      { id: 'piano', emoji: '🎹', label: 'Piano' },
      { id: 'trumpet', emoji: '🎺', label: 'Trumpet' }
    ],
    missingIndex: 0,
    correctId: 'drum',
    question: 'Watch these 3 musical instruments! Which instrument disappeared?',
    choices: [
      { id: 'drum', emoji: '🥁', label: 'Drum' },
      { id: 'violin', emoji: '🎻', label: 'Violin' },
      { id: 'bell', emoji: '🔔', label: 'Bell' },
      { id: 'guitar', emoji: '🎸', label: 'Guitar' }
    ]
  }
];

// =========================================================================
// CATEGORY 11: OCEAN & SPACE DISCOVERY (12 Science Wonders Questions)
// =========================================================================
export const DISCOVERY_QUESTION_POOL = [
  {
    id: 'disc_q1', clipKey: 'disc_q1', clueEmoji: '🐙',
    question: 'Whoa! Which wiggly ocean creature has eight long arms for swimming and hugging?',
    correctId: 'octopus',
    choices: [
      { id: 'octopus', emoji: '🐙', label: 'Octopus' },
      { id: 'crab', emoji: '🦀', label: 'Crab' },
      { id: 'starfish', emoji: '⭐', label: 'Starfish' },
      { id: 'seahorse', emoji: '🐴', label: 'Horse' }
    ]
  },
  {
    id: 'disc_q2', clipKey: 'disc_q2', clueEmoji: '🐢',
    question: 'Which gentle sea reptile carries a hard shell on its back and swims across the ocean?',
    correctId: 'turtle',
    choices: [
      { id: 'turtle', emoji: '🐢', label: 'Sea Turtle' },
      { id: 'whale', emoji: '🐋', label: 'Blue Whale' },
      { id: 'dolphin', emoji: '🐬', label: 'Dolphin' },
      { id: 'shrimp', emoji: '🦐', label: 'Shrimp' }
    ]
  },
  {
    id: 'disc_q3', clipKey: 'disc_q3', clueEmoji: '🌊',
    question: 'Experiment time! Which object will FLOAT right on top of the ocean water instead of sinking?',
    correctId: 'boat',
    choices: [
      { id: 'boat', emoji: '⛵', label: 'Wooden Boat' },
      { id: 'rock', emoji: '🪨', label: 'Heavy Rock' },
      { id: 'anchor', emoji: '⚓', label: 'Iron Anchor' },
      { id: 'coin', emoji: '🪙', label: 'Heavy Coin' }
    ]
  },
  {
    id: 'disc_q4', clipKey: 'disc_q4', clueEmoji: '🪨',
    question: 'Drop it in the pond! Which heavy item will SINK straight down to the bottom?',
    correctId: 'rock',
    choices: [
      { id: 'rock', emoji: '🪨', label: 'Heavy Rock' },
      { id: 'duck', emoji: '🦆', label: 'Bath Duck' },
      { id: 'leaf', emoji: '🍃', label: 'Light Leaf' },
      { id: 'ball', emoji: '🏖️', label: 'Beach Ball' }
    ]
  },
  {
    id: 'disc_q5', clipKey: 'disc_q5', clueEmoji: '🐋',
    question: 'What is the BIGGEST animal living in the whole ocean—even bigger than a dinosaur?',
    correctId: 'whale',
    choices: [
      { id: 'whale', emoji: '🐋', label: 'Blue Whale' },
      { id: 'clownfish', emoji: '🐠', label: 'Tiny Clownfish' },
      { id: 'crab', emoji: '🦀', label: 'Beach Crab' },
      { id: 'shrimp', emoji: '🦐', label: 'Little Shrimp' }
    ]
  },
  {
    id: 'disc_q6', clipKey: 'disc_q6', clueEmoji: '🐚',
    question: 'What tiny ocean treasure made by sea snails and clams can you find along Coral Beach?',
    correctId: 'shell',
    choices: [
      { id: 'shell', emoji: '🐚', label: 'Seashell' },
      { id: 'acorn', emoji: '🌰', label: 'Forest Acorn' },
      { id: 'apple', emoji: '🍎', label: 'Orchard Apple' },
      { id: 'snowflake', emoji: '❄️', label: 'Snowflake' }
    ]
  },
  {
    id: 'disc_q7', clipKey: 'disc_q7', clueEmoji: '🚀',
    question: 'Three, two, one, blast off! What awesome vehicle launches astronauts into outer space?',
    correctId: 'rocket',
    choices: [
      { id: 'rocket', emoji: '🚀', label: 'Space Rocket' },
      { id: 'bus', emoji: '🚌', label: 'School Bus' },
      { id: 'train', emoji: '🚆', label: 'Train' },
      { id: 'boat', emoji: '⛵', label: 'Sailboat' }
    ]
  },
  {
    id: 'disc_q8', clipKey: 'disc_q8', clueEmoji: '☀️',
    question: 'What giant glowing star gives our planet Earth warm light all day long?',
    correctId: 'sun',
    choices: [
      { id: 'sun', emoji: '☀️', label: 'The Sun' },
      { id: 'moon', emoji: '🌙', label: 'The Moon' },
      { id: 'cloud', emoji: '☁️', label: 'A Rain Cloud' },
      { id: 'kite', emoji: '🪁', label: 'A Kite' }
    ]
  },
  {
    id: 'disc_q9', clipKey: 'disc_q9', clueEmoji: '🌍',
    question: 'Look from outer space! Which blue and green planet is our cozy home?',
    correctId: 'earth',
    choices: [
      { id: 'earth', emoji: '🌍', label: 'Planet Earth' },
      { id: 'saturn', emoji: '🪐', label: 'Ringed Saturn' },
      { id: 'sun', emoji: '☀️', label: 'Glowing Sun' },
      { id: 'comet', emoji: '☄️', label: 'Ice Comet' }
    ]
  },
  {
    id: 'disc_q10', clipKey: 'disc_q10', clueEmoji: '🪐',
    question: 'Look at that space planet wearing icy golden rings all around it! What is it?',
    correctId: 'saturn',
    choices: [
      { id: 'saturn', emoji: '🪐', label: 'Saturn with Rings' },
      { id: 'moon', emoji: '🌕', label: 'Full Moon' },
      { id: 'meteor', emoji: '🌠', label: 'Shooting Star' },
      { id: 'cloud', emoji: '☁️', label: 'Cloud' }
    ]
  },
  {
    id: 'disc_q11', clipKey: 'disc_q11', clueEmoji: '🌈',
    question: 'What two weather things work together to paint a colorful rainbow across the sky?',
    correctId: 'sun_rain',
    choices: [
      { id: 'sun_rain', emoji: '🌦️', label: 'Sun & Raindrops' },
      { id: 'snow', emoji: '❄️', label: 'Snow & Ice' },
      { id: 'wind', emoji: '💨', label: 'Night Wind' },
      { id: 'sand', emoji: '🏜️', label: 'Desert Sand' }
    ]
  },
  {
    id: 'disc_q12', clipKey: 'disc_q12', clueEmoji: '🧑‍🚀',
    question: 'Why do astronauts wear white space helmets and suits when floating outside a rocket?',
    correctId: 'breathe',
    choices: [
      { id: 'breathe', emoji: '🫧', label: 'To Breathe Safe Air' },
      { id: 'swim', emoji: '🏊', label: 'To Swim Underwater' },
      { id: 'cook', emoji: '🍳', label: 'To Bake Pancakes' },
      { id: 'nap', emoji: '🛌', label: 'To Sleep in Mud' }
    ]
  }
];

export const MERIT_STICKERS = [
  { id: 's1', name: 'Camp Welcome', emoji: '🏕️', starsNeeded: 0 },
  { id: 's2', name: 'Fox Friend', emoji: '🦊', starsNeeded: 1 },
  { id: 's3', name: 'Apple Counter', emoji: '🍎', starsNeeded: 2 },
  { id: 's4', name: 'ABC Explorer', emoji: '🔤', starsNeeded: 3 },
  { id: 's5', name: 'Color Artist', emoji: '🎨', starsNeeded: 4 },
  { id: 's6', name: 'Star Mathematician', emoji: '🔢', starsNeeded: 5 },
  { id: 's7', name: 'Shape Master', emoji: '⭐', starsNeeded: 6 },
  { id: 's8', name: 'Kind Heart', emoji: '❤️', starsNeeded: 7 },
  { id: 's9', name: 'Safe Scout', emoji: '🧭', starsNeeded: 8 },
  { id: 's10', name: 'Word Wizard', emoji: '🔍', starsNeeded: 9 },
  { id: 's11', name: 'Dino Explorer', emoji: '🦕', starsNeeded: 10 },
  { id: 's12', name: 'Music Maestro', emoji: '🎵', starsNeeded: 11 },
  { id: 's13', name: 'Shadow Detective', emoji: '👀', starsNeeded: 12 },
  { id: 's14', name: 'Treasure Hunter', emoji: '💎', starsNeeded: 13 },
  { id: 's15', name: 'Ocean & Space', emoji: '🚀', starsNeeded: 14 },
  { id: 's16', name: 'Pond Duck', emoji: '🦆', starsNeeded: 15 },
  { id: 's17', name: 'Grand Scout Hero', emoji: '🏆', starsNeeded: 18 }
];

const CHOICE_POOL_MAP = {
  logic: LOGIC_QUESTION_POOL,
  creativity: CREATIVITY_QUESTION_POOL,
  emotions: EMOTIONS_QUESTION_POOL,
  habits: HABITS_QUESTION_POOL,
  opposites: OPPOSITES_QUESTION_POOL,
  sounds: SOUNDS_QUESTION_POOL,
  memory: MEMORY_QUESTION_POOL,
  discovery: DISCOVERY_QUESTION_POOL
};

/**
 * Generates a 10-Question Randomized Deck for ANY of the 11 Categories!
 */
export function generateCategoryDeck(category, total = 10, preferredLetter = null) {
  if (category === 'abc') {
    const allLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    let pool = shuffleArray(ABC_QUESTION_POOL);
    if (preferredLetter) {
      const idx = pool.findIndex((q) => q.targetLetter === preferredLetter);
      if (idx > 0) {
        const [first] = pool.splice(idx, 1);
        pool.unshift(first);
      }
    }
    return pool.slice(0, total).map((item) => {
      const distractors = shuffleArray(
        allLetters.filter((l) => l !== item.targetLetter)
      ).slice(0, 3);
      return {
        category: 'abc',
        ...item,
        choices: shuffleArray([item.targetLetter, ...distractors])
      };
    });
  }

  if (category === 'math') {
    const pool = shuffleArray(MATH_QUESTION_POOL);
    return pool.slice(0, total).map((item) => {
      const allNums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => n !== item.count);
      const distractors = shuffleArray(allNums).slice(0, 3);
      return {
        category: 'math',
        ...item,
        choices: shuffleArray([item.count, ...distractors])
      };
    });
  }

  if (CHOICE_POOL_MAP[category]) {
    const pool = shuffleArray(CHOICE_POOL_MAP[category]);
    return pool.slice(0, total).map((item) => ({
      category,
      ...item,
      choices: shuffleArray(item.choices)
    }));
  }

  // Default: 'shape'
  const baseShapes = SHAPE_SVG_ITEMS.slice(0, 12);
  const pool = shuffleArray(SHAPE_SVG_ITEMS);
  return pool.slice(0, total).map((item) => {
    const targetShape = item.targetBaseId
      ? baseShapes.find((s) => s.id === item.targetBaseId)
      : item;
    const distractors = shuffleArray(
      baseShapes.filter((s) => s.id !== targetShape.id)
    ).slice(0, 3);
    return {
      category: 'shape',
      clipKey: item.clipKey,
      question: item.question,
      target: targetShape,
      choices: shuffleArray([targetShape, ...distractors])
    };
  });
}
