// Generates expressive, crystal-clear, unwarped neural MP3 voice-overs for Scout Island 3D
// Uses flagship Multilingual & Expressive Neural voices with pitch=+0Hz and volume=+18%

const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
const fs = require('fs');
const path = require('path');

const OUT_DIR = path.join(__dirname, '..', 'public', 'voices');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Flagship expressive natural voices (ZERO pitch warping!)
const V = {
  EMMA: 'en-US-EmmaMultilingualNeural',       // Cheerful, clear, conversational teacher/narrator
  AVA: 'en-US-AvaMultilingualNeural',         // Expressive, warm, caring storyteller
  ANA: 'en-US-AnaNeural',                     // Cute playful kid/puppy/duck voice
  MAISIE: 'en-GB-MaisieNeural',               // Sweet British young girl voice
  LIBBY: 'en-GB-LibbyNeural',                 // Bright friendly British voice
  BRIAN: 'en-US-BrianMultilingualNeural',     // Friendly, warm, casual guy
  ANDREW: 'en-US-AndrewNeural',               // Warm, confident male
  NATASHA: 'en-AU-NatashaNeural',             // Energetic Australian female
  WILLIAM: 'en-AU-WilliamMultilingualNeural', // Warm cheerful Australian male
  RYAN: 'en-GB-RyanNeural'                    // Lively upbeat British male
};

// Format: clipKey -> [voice, rate, spokenText]
const CLIPS = {
  // =========================================================================
  // 1. 12 TALKING CREATURES (24 Characterful Expressive Dialogues)
  // =========================================================================
  greet_fox_1: [V.AVA, '-1%', "Hey there, Little Scout! I'm Foxy the Red Fox! Welcome to my forest home! Did you know I sleep in a cozy underground burrow called a Den... and I wrap my big fluffy tail around my nose like a warm blanket?"],
  greet_fox_2: [V.AVA, '-1%', "I have super sharp ears! I can even hear a tiny mouse squeaking under the grass! Want to play ten fun forest challenges with me?"],

  greet_shiba_1: [V.ANA, '+0%', "Woof! Hello, friend! I'm Toby the Puppy! I'm so excited you came to play with me! Whenever I'm happy, I wag my curly tail as fast as I can!"],
  greet_shiba_2: [V.ANA, '+0%', "Did you know dogs have an amazing sense of smell? My wet nose can smell yummy treats from far away! Let's play our game together!"],

  greet_deer_1: [V.MAISIE, '-2%', "Hello, Little Scout! I'm Bambi the Forest Deer! I love leaping over logs and munching on tender green leaves and sweet berries in the woods!"],
  greet_deer_2: [V.MAISIE, '-2%', "Did you know a baby deer is called a Fawn... and has little white spots on its back to hide in the sunshine? Let's test your nature skills!"],

  greet_cow_1: [V.EMMA, '-3%', "Howdy, Little Scout! I'm Daisy the Meadow Cow! I spend my sunny days chewing fresh green grass, and making delicious milk for cheese and butter!"],
  greet_cow_2: [V.EMMA, '-3%', "Did you know cows have four parts in their tummy to help digest tough grass... and a baby cow is called a Calf? Ready to play together?"],

  greet_horse_1: [V.ANDREW, '-2%', "Hey partner! I'm Rusty the Horse! I have strong hooves for galloping fast across the island meadow!"],
  greet_horse_2: [V.ANDREW, '-2%', "Did you know horses can sleep while standing up on all four legs... and a young horse is called a Foal? Let's race through ten fun questions!"],

  greet_duck_1: [V.ANA, '+2%', "Quack, hi Little Scout! I'm Ducky! Welcome to my sparkling blue pond! My webbed feet work just like little paddles to help me swim!"],
  greet_duck_2: [V.ANA, '+2%', "Did you know my feathers are waterproof... so my tummy stays warm and dry even when I dive for pond plants? Come play with me!"],

  greet_alpaca_1: [V.LIBBY, '-2%', "Hiya, Scout! I'm Fluffy the Alpaca! Touch my super soft coat! It grows thick curly fleece that keeps me warm in cool mountain air!"],
  greet_alpaca_2: [V.LIBBY, '-2%', "Did you know alpacas love humming softly when we feel happy and curious? Let us paint, imagine, and play ten creative puzzles!"],

  greet_husky_1: [V.BRIAN, '+0%', "Aroo! Hello Explorer! I'm Balto the Husky! My thick double coat keeps me cozy even in deep winter snow, and I love running across bridges!"],
  greet_husky_2: [V.BRIAN, '+0%', "Huskies are team players who love counting stars and pulling sleds together! Want to count and solve ten fun puzzles with me?"],

  greet_triceratops_1: [V.NATASHA, '-2%', "Stomp, stomp! Welcome to Dino Island, Little Scout! I'm Trixie the Triceratops! Count my three big horns on my head and my giant leafy frill!"],
  greet_triceratops_2: [V.NATASHA, '-2%', "Even though I look mighty, I only munch on crunchy ferns, leaves, and plants! Want to play ten clever dinosaur logic puzzles with me?"],

  greet_stegosaurus_1: [V.WILLIAM, '-2%', "Roar! Hello, friend! I'm Spike the Stegosaurus! Look along my back... I wear two rows of diamond-shaped plates that warm me up in the sunshine!"],
  greet_stegosaurus_2: [V.WILLIAM, '-2%', "My spiky tail helps protect me while I snack on juicy bushes! Ready to spot shapes and patterns on Dino Island?"],

  greet_apatos_1: [V.ANDREW, '-6%', "Hoo-ooo, Little Scout! Way up here! I'm Longneck the Apatosaurus! My super long neck lets me reach yummy green leaves at the very top of tall palm trees!"],
  greet_apatos_2: [V.ANDREW, '-6%', "From up high, I can see every bridge, island, and dinosaur egg below! Want to count along with a gentle giant?"],

  greet_crab_1: [V.RYAN, '+2%', "Click-clack, ahoy Little Scout! I'm Captain Crabby of Coral Beach! Look at my bright red pincers... and guess how I walk across the warm sand! Sideways!"],
  greet_crab_2: [V.RYAN, '+2%', "My hard shell acts like knight armor while I watch colorful ocean fish swim past the pier! Want to spell sunny beach words with me?"],

  // =========================================================================
  // 2. CATEGORY 1: ABC (33 Crisp Enunciated Phonics & Word Questions)
  // =========================================================================
  word_APPLE: [V.EMMA, '-4%', "Listen closely! Apple! Which letter does the word, Apple, start with?"],
  word_BEAR: [V.EMMA, '-4%', "Listen closely! Bear! Which letter does the word, Bear, start with?"],
  word_CAT: [V.EMMA, '-4%', "Listen! Cat! Which letter does the word, Cat, begin with?"],
  word_COW: [V.EMMA, '-4%', "Listen! Cow! Which letter does the word, Cow, begin with?"],
  word_DEER: [V.EMMA, '-4%', "Listen closely! Deer! Which letter does the word, Deer, start with?"],
  word_DOG: [V.EMMA, '-4%', "Listen! Dog! Which letter does the word, Dog, start with?"],
  word_DUCK: [V.EMMA, '-4%', "Listen! Duck! Which letter does the word, Duck, start with?"],
  word_ELEPHANT: [V.EMMA, '-4%', "Listen closely! Elephant! Which letter does, Elephant, start with?"],
  word_FOX: [V.EMMA, '-4%', "Listen! Fox! Which letter does the word, Fox, start with?"],
  word_GIRAFFE: [V.EMMA, '-4%', "Listen closely! Giraffe! Which letter does, Giraffe, begin with?"],
  word_HORSE: [V.EMMA, '-4%', "Listen! Horse! Which letter does the word, Horse, begin with?"],
  word_IGLOO: [V.EMMA, '-4%', "Listen closely! Igloo! Which letter does the word, Igloo, start with?"],
  word_KITE: [V.EMMA, '-4%', "Listen! Kite! Which letter does the word, Kite, start with?"],
  word_LION: [V.EMMA, '-4%', "Listen! Lion! Which letter does the word, Lion, begin with?"],
  word_MONKEY: [V.EMMA, '-4%', "Listen closely! Monkey! Which letter does, Monkey, start with?"],
  word_NEST: [V.EMMA, '-4%', "Listen! Nest! Which letter does the word, Nest, begin with?"],
  word_ORANGE: [V.EMMA, '-4%', "Listen closely! Orange! Which letter does, Orange, start with?"],
  word_PANDA: [V.EMMA, '-4%', "Listen! Panda! Which letter does the word, Panda, begin with?"],
  word_QUEEN: [V.EMMA, '-4%', "Listen! Queen! Which letter does the word, Queen, start with?"],
  word_RABBIT: [V.EMMA, '-4%', "Listen closely! Rabbit! Which letter does, Rabbit, start with?"],
  word_STAR: [V.EMMA, '-4%', "Listen! Star! Which letter does the word, Star, start with?"],
  word_SUN: [V.EMMA, '-4%', "Listen! Sun! Which letter does the word, Sun, start with?"],
  word_TREE: [V.EMMA, '-4%', "Listen! Tree! Which letter does the word, Tree, begin with?"],
  word_ZEBRA: [V.EMMA, '-4%', "Listen! Zebra! Which letter does the word, Zebra, begin with?"],
  word_DINOSAUR: [V.EMMA, '-4%', "Listen closely! Dinosaur! Which letter does the word, Dinosaur, start with?"],
  word_CRAB: [V.EMMA, '-4%', "Listen! Crab! Which letter does the word, Crab, start with?"],
  word_BOAT: [V.EMMA, '-4%', "Listen! Boat! Which letter does the word, Boat, start with?"],
  word_FISH: [V.EMMA, '-4%', "Listen! Fish! Which letter does the word, Fish, start with?"],

  abc_end_FOX: [V.EMMA, '-4%', "Listen to the end of Fox! Which letter finishes the word, Fox?"],
  abc_end_CAT: [V.EMMA, '-4%', "Listen to the end of Cat! Which letter finishes the word, Cat?"],
  abc_end_DOG: [V.EMMA, '-4%', "Listen to the end of Dog! Which letter finishes the word, Dog?"],
  abc_mid_SUN: [V.EMMA, '-4%', "Look at Sun! Which vowel letter belongs right in the middle of Sun?"],
  abc_end_ZEBRA: [V.EMMA, '-4%', "Listen carefully! Which letter goes at the very end of the word, Zebra?"],

  // =========================================================================
  // 3. CATEGORY 2: MATH (15 Warm, Clear Counting, Addition & Subtraction Clips)
  // =========================================================================
  math_q1: [V.EMMA, '-4%', "Let's count! How many red apples are in the basket? Tap each apple to count them!"],
  math_q2: [V.EMMA, '-4%', "Let's count! How many yellow bananas do you see? Tap each banana to count them!"],
  math_q3: [V.EMMA, '-4%', "Look! How many sweet oranges are there? Tap each orange to count them out loud!"],
  math_q4: [V.EMMA, '-4%', "Yum! How many red strawberries are in the basket? Tap each strawberry to count!"],
  math_q5: [V.EMMA, '-4%', "How many green pears can you count? Tap each pear one by one!"],
  math_q6: [V.EMMA, '-4%', "How many purple grape bunches are there? Tap each one to count them!"],
  math_q7: [V.EMMA, '-4%', "Let's add them up! What is two red apples, plus one more red apple?"],
  math_q8: [V.EMMA, '-4%', "Let's add them together! What is two sweet oranges, plus two more sweet oranges?"],
  math_q9: [V.EMMA, '-4%', "Time to add! What is three yellow bananas, plus two more yellow bananas?"],
  math_q10: [V.EMMA, '-4%', "Add them all up! What is three strawberries, plus three more strawberries?"],
  math_q11: [V.EMMA, '-4%', "Let's count altogether! What is four red apples, plus three more red apples?"],
  math_q12: [V.EMMA, '-4%', "Big addition! What is five oranges, plus three more oranges altogether?"],
  math_q13: [V.EMMA, '-4%', "Let's share! We have four red apples, and give one to Foxy! How many are left?"],
  math_q14: [V.EMMA, '-4%', "Look closely! We have five yellow bananas, and give two away! How many are left?"],
  math_q15: [V.EMMA, '-4%', "Let's share with Bambi! We have six strawberries, and share two! How many are left?"],

  // =========================================================================
  // 4. CATEGORY 3: LOGIC (19 Lively Pattern & Science Questions, Zero Symbols!)
  // =========================================================================
  logic_q1: [V.AVA, '-2%', "Look at the pattern! Apple... Banana... Apple... Banana... Apple! Which fruit comes next?"],
  logic_q2: [V.AVA, '-2%', "Look at the pattern! Star... Blue Circle... Star... Blue Circle... Star! Which shape comes next?"],
  logic_q3: [V.AVA, '-2%', "Look at the pattern! Puppy... Kitty... Puppy... Kitty... Puppy! Who comes next in line?"],
  sci_odd_fruit: [V.AVA, '-2%', "Odd one out! Which one of these is NOT a fruit you can eat?"],
  sci_fly_sky: [V.AVA, '-2%', "Think about animals! Which animal has wings and feathers to fly high in the sky?"],
  logic_q6: [V.AVA, '-2%', "Which animal lives underwater and swims in the sea?"],
  sci_fox_home: [V.AVA, '-2%', "Where does Foxy the Red Fox sleep to stay warm and safe at night?"],
  sci_cow_food: [V.AVA, '-2%', "What healthy food does Daisy the Cow love to munch in the meadow?"],
  sci_baby_duck: [V.AVA, '-2%', "Aww! What do we call a cute little baby duck?"],
  sci_baby_deer: [V.AVA, '-2%', "Nature question! What is the special name for a spotted baby deer?"],
  sci_bee_make: [V.AVA, '-2%', "Buzz buzz! What sweet golden food do busy bees make inside their hive?"],
  logic_q12: [V.AVA, '-2%', "Think about animal sizes! Which of these animals is the biggest and heaviest?"],
  logic_q13: [V.AVA, '-2%', "Zoom! Which of these is the fastest way to travel across a long road?"],
  logic_q14: [V.AVA, '-2%', "Look up! What shines brightly in the dark sky at night, along with the stars?"],
  logic_q15: [V.AVA, '-2%', "Drip drop! What should you carry to stay dry when rain falls from the clouds?"],
  sci_dino_horns: [V.NATASHA, '-2%', "Count Trixie the Triceratops! How many horns does a Triceratops have on its face?"],
  sci_dino_food: [V.NATASHA, '-2%', "What healthy food do gentle giant dinosaurs like Apatosaurus love to eat?"],
  sci_crab_walk: [V.RYAN, '+0%', "How does Captain Crabby usually walk across the sandy beach?"],
  sci_ocean_fish: [V.AVA, '-2%', "What helps colorful ocean fish breathe underwater in the Coral Sea?"],

  // =========================================================================
  // 5. CATEGORY 4: CREATIVITY (15 Expressive Art, Color Mixing & Music Questions)
  // =========================================================================
  creat_q1: [V.AVA, '-2%', "Let's mix paint! What color do you get when you mix red, and yellow paint together?"],
  creat_q2: [V.AVA, '-2%', "Time to mix colors! When you mix blue, and yellow paint, what color does it make?"],
  creat_q3: [V.AVA, '-2%', "Let's mix red and blue paint! Which royal color do they make together?"],
  creat_q4: [V.AVA, '-2%', "What soft color do you get when you mix bright red, with white paint?"],
  creat_q5: [V.AVA, '-2%', "When you mix a drop of black into white paint, what color do you get?"],
  creat_q6: [V.AVA, '-2%', "Which art tool has soft bristles that you dip into paint to paint a picture?"],
  creat_q7: [V.AVA, '-2%', "Which musical instrument has black and white keys that you press with your fingers?"],
  creat_q8: [V.AVA, '-2%', "Boom boom! Which instrument do you tap with two wooden sticks to make a fun rhythm beat?"],
  creat_q9: [V.AVA, '-2%', "Which musical instrument has six strings that you strum to play a campfire song?"],
  creat_q10: [V.AVA, '-2%', "If you are painting a sunny daytime sky and the ocean, which color paint do you need most?"],
  creat_q11: [V.AVA, '-2%', "If you are coloring leaves on a summer tree and meadow grass, which crayon should you pick?"],
  creat_q12: [V.AVA, '-2%', "Snip, snip! Which tool do you use carefully to cut paper into fun craft shapes?"],
  creat_q13: [V.AVA, '-2%', "Look at a colorful rainbow after the rain! What bright warm color is at the very top of a rainbow?"],
  creat_q14: [V.AVA, '-2%', "If you are dressing up as a shiny King or Queen in a play, what do you wear on your head?"],
  creat_q15: [V.AVA, '-2%', "Say cheese! Which creative gadget do you click to take a photo of your animal friends?"],

  // =========================================================================
  // 6. CATEGORY 5: SHAPE (15 Warm, Clear Shape & Real-World Geometry Questions)
  // =========================================================================
  ask_red_star: [V.EMMA, '-3%', "Can you find the bright Red Star?"],
  ask_blue_circle: [V.EMMA, '-3%', "Which one is the round Blue Circle?"],
  ask_green_square: [V.EMMA, '-3%', "Can you tap on the shiny Green Square?"],
  ask_yellow_triangle: [V.EMMA, '-3%', "Do you see the sunny Yellow Triangle?"],
  ask_purple_heart: [V.EMMA, '-3%', "Could you pick the lovely Purple Heart?"],
  ask_orange_diamond: [V.EMMA, '-3%', "Spot the shape! Which one is the Orange Diamond?"],
  ask_blue_star: [V.EMMA, '-3%', "Can you find the sparkling Blue Star?"],
  ask_green_circle: [V.EMMA, '-3%', "Where is the round Green Circle hiding?"],
  ask_red_square: [V.EMMA, '-3%', "Can you spot the bright Red Square?"],
  ask_purple_triangle: [V.EMMA, '-3%', "Which one of these is the Purple Triangle?"],
  ask_yellow_heart: [V.EMMA, '-3%', "Can you tap the golden Yellow Heart?"],
  ask_pink_diamond: [V.EMMA, '-3%', "Look at the shapes! Which one is the Pink Diamond?"],
  shape_q13: [V.EMMA, '-3%', "Yum! A slice of delicious pizza looks like which three-sided shape?"],
  shape_q14: [V.EMMA, '-3%', "Think about shapes! A rolling bicycle wheel and a full moon are round like which shape?"],
  shape_q15: [V.EMMA, '-3%', "Look closely! A window or picture frame with four equal sides is shaped like what?"],

  // =========================================================================
  // 7. NUMBERS 1-10 + PRAISES + GENTLE HINTS + GAME EVENTS
  // =========================================================================
  num_1: [V.EMMA, '+0%', "One!"],
  num_2: [V.EMMA, '+0%', "Two!"],
  num_3: [V.EMMA, '+0%', "Three!"],
  num_4: [V.EMMA, '+0%', "Four!"],
  num_5: [V.EMMA, '+0%', "Five!"],
  num_6: [V.EMMA, '+0%', "Six!"],
  num_7: [V.EMMA, '+0%', "Seven!"],
  num_8: [V.EMMA, '+0%', "Eight!"],
  num_9: [V.EMMA, '+0%', "Nine!"],
  num_10: [V.EMMA, '+0%', "Ten!"],

  praise_abc: [V.EMMA, '+2%', "Yay, spot on! You completed the word like a superstar!"],
  praise_math: [V.EMMA, '+2%', "Awesome counting! That is the exact right number!"],
  praise_shape: [V.EMMA, '+2%', "Woohoo! You found the exact right shape!"],
  praise_logic: [V.AVA, '+2%', "Super smart thinking! You solved the puzzle!"],
  praise_creativity: [V.AVA, '+2%', "Amazing creativity! What a wonderful artist you are!"],
  praise_safari: [V.EMMA, '+2%', "Woohoo! You got it right! Here is a shiny Scout Star!"],

  hint_abc: [V.AVA, '-2%', "So close! Listen to the sound of the word one more time!"],
  hint_math: [V.AVA, '-2%', "Almost! Try tapping on each fruit first so we can count them together!"],
  hint_shape: [V.AVA, '-2%', "Ooh, good try! Let's look closely and pick another shape!"],
  hint_logic: [V.AVA, '-2%', "Good try! Let's think one more time and pick a different answer!"],
  hint_creativity: [V.AVA, '-2%', "Nice try, Little Artist! Let's imagine carefully and try another choice!"],
  hint_safari: [V.AVA, '-2%', "Ooh, good try! Let's think one more time and try a different choice!"],

  round_complete: [V.EMMA, '+2%', "Hooray! You finished all ten challenges at this spot! You are a Super Scout!"],
  chest_open: [V.EMMA, '+2%', "Whoa! Treasure chest opened! You found three bonus gold stars!"],
  hat_equipped: [V.AVA, '+0%', "Looking awesome! That new hat fits your Scout character really well!"],
  hat_locked: [V.AVA, '-2%', "Keep collecting stars in the games... and you will unlock this special hat soon!"],
  welcome_badges: [V.EMMA, '-2%', "Welcome to your Scout Sticker Book! Whenever you earn stars, you can try on cool new hats right here!"],

  // =========================================================================
  // 8. NEW CATEGORIES: EMOTIONS, HABITS, OPPOSITES, SOUNDS, MEMORY, DISCOVERY
  // =========================================================================
  emo_q1: [V.AVA, '-2%', "Look! Your friend gives you a yummy birthday surprise! How do you feel?"],
  emo_q2: [V.AVA, '-2%', "Oh no! Toby dropped his ice cream on the ground! How might Toby feel right now?"],
  emo_q3: [V.AVA, '-2%', "Boom! Loud thunder claps outside the tent at night! Which face shows feeling scared?"],
  emo_q4: [V.AVA, '-2%', "Wow! A giant balloon pops out of a magic box! Which face shows feeling surprised?"],
  emo_q5: [V.AVA, '-2%', "After a long day hiking Scout Island, you start yawning! How do you feel?"],
  emo_q6: [V.AVA, '-2%', "Someone knocked down your tall block tower! Which face shows feeling angry?"],
  emo_q7: [V.AVA, '-2%', "Your friend fell while running and feels sad! What does a kind Little Scout do?"],
  emo_q8: [V.AVA, '-2%', "You have two fun toy trucks and Foxy has none! What is the kindest thing to do?"],
  emo_q9: [V.AVA, '-2%', "Grandma hands you a warm cookie! What polite magic words should you say?"],
  emo_q10: [V.AVA, '-2%', "Oops! You accidentally bumped a friend while playing! What kind words should you say?"],
  emo_q11: [V.AVA, '-2%', "When you feel upset or angry, what is a calm Scout trick to feel better?"],
  emo_q12: [V.AVA, '-2%', "A good Scout protects the forest! What should you do with an empty juice wrapper?"],

  hab_q1: [V.EMMA, '-3%', "You just finished playing in the muddy garden! What should you do before eating lunch?"],
  hab_q2: [V.EMMA, '-3%', "It is bedtime! What should we use every morning and night to keep our teeth sparkly clean?"],
  hab_q3: [V.EMMA, '-3%', "Time to ride your bicycle! What safety gear must you wear on your head?"],
  hab_q4: [V.EMMA, '-3%', "You want to cross the street with Mom or Dad! What should you always do first?"],
  hab_q5: [V.EMMA, '-3%', "Look outside! Raindrops are falling everywhere! What should a smart Scout wear?"],
  hab_q6: [V.EMMA, '-3%', "Which healthy snack gives you strong muscles and energy to explore Scout Island?"],
  hab_q7: [V.EMMA, '-3%', "Look at the glowing campfire! Which rule keeps Little Scouts safe around fire?"],
  hab_q8: [V.EMMA, '-3%', "Whenever you sit inside a car for a road trip, what must click safely across you?"],
  hab_q9: [V.EMMA, '-3%', "The bright sunshine is super hot at Coral Beach! What helps protect your eyes and skin?"],
  hab_q10: [V.EMMA, '-3%', "Playtime is over and toys are all over the floor! What should a helpful Scout do?"],
  hab_q11: [V.EMMA, '-3%', "You feel thirsty after running in Safari Meadow! What is the healthiest drink for kids?"],
  hab_q12: [V.EMMA, '-3%', "Stars are twinkling outside and it is time for bed! How can we grow tall and healthy?"],

  opp_q1: [V.EMMA, '-3%', "An elephant is very BIG! Which animal is the opposite... tiny and SMALL?"],
  opp_q2: [V.EMMA, '-3%', "A campfire is HOT! Which one is the opposite... icy COLD?"],
  opp_q3: [V.EMMA, '-3%', "Bright sunshine means DAYTIME! Which picture shows the opposite... NIGHT?"],
  opp_q4: [V.EMMA, '-3%', "A cheetah runs super FAST! Which animal moves the opposite... very SLOW?"],
  opp_q5: [V.EMMA, '-3%', "Longneck the giraffe is TALL! Which one is the opposite... SHORT near the ground?"],
  opp_q6: [V.EMMA, '-3%', "The red balloon floats UP in the sky! Which arrow points the opposite... DOWN?"],
  opp_q7: [V.EMMA, '-3%', "Splashing in ocean waves makes you WET! What cozy thing helps make you DRY?"],
  opp_q8: [V.EMMA, '-3%', "Smiling big means HAPPY! Which face shows the opposite feeling... SAD?"],
  opp_q9: [V.EMMA, '-3%', "Who is the brave community helper who drives a red truck and puts out fires?"],
  opp_q10: [V.EMMA, '-3%', "Who helps check your heartbeat and makes you feel better when you are sick?"],
  opp_q11: [V.EMMA, '-3%', "Which part of your body do you use to listen to birds singing and music playing?"],
  opp_q12: [V.EMMA, '-3%', "Which part of your face helps you smell sweet flowers and yummy cookies?"],
  opp_q13: [V.EMMA, '-3%', "Choo-choo! Which long vehicle rides on steel tracks across mountains and towns?"],
  opp_q14: [V.EMMA, '-3%', "Who wears a tall white hat in the kitchen to bake yummy bread and cupcakes?"],

  snd_q1: [V.AVA, '-2%', "Tap Play Sound and listen closely! Was that chime a high squeaky note, or a low deep note?"],
  snd_q2: [V.AVA, '-2%', "Listen to the mystery sound! Does it sound like a deep low tuba note, or a tiny high whistle?"],
  snd_q3: [V.AVA, '-2%', "Listen to this rhythm beat! Is the music tapping fast like a hopping bunny, or super slow?"],
  snd_q4: [V.AVA, '-2%', "Listen calmly to these taps! Is this rhythm beat fast, or slow like a sleepy turtle?"],
  snd_q5: [V.AVA, '-2%', "Listen to the five xylophone notes! Are the notes climbing up higher, or going down?"],
  snd_q6: [V.AVA, '-2%', "Hear the xylophone melody! Are the notes sliding down the slide, or climbing up?"],
  snd_q7: [V.ANA, '-2%', "Listen! Moooo! Moooo! Which meadow friend makes that happy sound?"],
  snd_q8: [V.ANA, '+0%', "Listen! Quack, quack, quack! Who is splashing in the pond making that sound?"],
  snd_q9: [V.ANA, '+0%', "Listen! Woof, woof, arf! Which loyal pet loves barking hello to you?"],
  snd_q10: [V.ANA, '-2%', "Listen! Meow! Purr! Which furry animal purrs softly when petted?"],
  snd_q11: [V.ANA, '+0%', "Listen! Ribbit, ribbit! Croak! Who hops on green lilypads and says ribbit?"],
  snd_q12: [V.ANA, '-4%', "Listen! Hoo-hoo! Hoo-hoo! Which wise bird hoots high up in a tree at night?"],

  mem_q1: [V.AVA, '-2%', "Shadow Mystery! Look at that long trunk and big ears! Who is hiding in the shadow?"],
  mem_q2: [V.AVA, '-2%', "Look at that super long neck! Which safari animal matches this shadow?"],
  mem_q3: [V.AVA, '-2%', "Ooh, look at those two pretty wings! What gentle flyer is hiding in this shadow?"],
  mem_q4: [V.AVA, '-2%', "Look at that long dinosaur tail and neck! Who is hiding on Dino Island?"],
  mem_q5: [V.AVA, '-2%', "Look at those snappy claws! Which beach creature makes this shadow?"],
  mem_q6: [V.AVA, '-2%', "Look closely at the pointed nose and fins! What flies into space in this shadow?"],
  mem_q7: [V.EMMA, '-2%', "Watch closely! Remember all three fruits before one hides! Which fruit disappeared?"],
  mem_q8: [V.EMMA, '-2%', "Watch the three Scout friends! Which animal friend hid behind the mystery box?"],
  mem_q9: [V.EMMA, '-2%', "Remember these three sky treasures! Which bright one disappeared?"],
  mem_q10: [V.EMMA, '-2%', "Remember our three Scout camp gear items! Which one vanished behind the question mark?"],
  mem_q11: [V.EMMA, '-2%', "Look at the three sea friends! Can you remember which friend hid away?"],
  mem_q12: [V.EMMA, '-2%', "Watch these three musical instruments! Which instrument disappeared?"],

  disc_q1: [V.EMMA, '-2%', "Whoa! Which wiggly ocean creature has eight long arms for swimming and hugging?"],
  disc_q2: [V.EMMA, '-2%', "Which gentle sea reptile carries a hard shell on its back and swims across the ocean?"],
  disc_q3: [V.EMMA, '-2%', "Experiment time! Which object will float right on top of the ocean water instead of sinking?"],
  disc_q4: [V.EMMA, '-2%', "Drop it in the pond! Which heavy item will sink straight down to the bottom?"],
  disc_q5: [V.EMMA, '-2%', "What is the biggest animal living in the whole ocean... even bigger than a dinosaur?"],
  disc_q6: [V.EMMA, '-2%', "What tiny ocean treasure made by sea snails and clams can you find along Coral Beach?"],
  disc_q7: [V.EMMA, '-2%', "Three, two, one, blast off! What awesome vehicle launches astronauts into outer space?"],
  disc_q8: [V.EMMA, '-2%', "What giant glowing star gives our planet Earth warm light all day long?"],
  disc_q9: [V.EMMA, '-2%', "Look from outer space! Which blue and green planet is our cozy home?"],
  disc_q10: [V.EMMA, '-2%', "Look at that space planet wearing icy golden rings all around it! What is it?"],
  disc_q11: [V.EMMA, '-2%', "What two weather things work together to paint a colorful rainbow across the sky?"],
  disc_q12: [V.EMMA, '-2%', "Why do astronauts wear white space helmets and suits when floating outside a rocket?"],

  praise_emotions: [V.AVA, '+2%', "What a kind and thoughtful Little Scout you are! Great answer!"],
  hint_emotions: [V.AVA, '-2%', "Good try! Think about how a kind friend would feel and pick another choice!"],
  praise_habits: [V.EMMA, '+2%', "Awesome job! You know how to stay safe, clean, and healthy!"],
  hint_habits: [V.AVA, '-2%', "Almost! Think about what keeps Little Scouts safe and healthy!"],
  praise_opposites: [V.EMMA, '+2%', "Woohoo! You know your opposites and words like a champion!"],
  hint_opposites: [V.AVA, '-2%', "So close! Think about the very opposite word and try again!"],
  praise_sounds: [V.ANA, '+2%', "Super ears! You listened carefully and guessed the exact sound!"],
  hint_sounds: [V.AVA, '-2%', "Tap Play Sound one more time and listen closely with your ears!"],
  praise_memory: [V.AVA, '+2%', "Amazing eyes and super memory, Detective Scout!"],
  hint_memory: [V.AVA, '-2%', "Good guess! Look closely or tap Peek Again to spot the mystery!"],
  praise_discovery: [V.EMMA, '+2%', "Blast off, Scientist Scout! You discovered the right answer!"],
  hint_discovery: [V.AVA, '-2%', "Curious try! Think about ocean wonders and space, and pick another!"]
};

const FALLBACK_VOICES = [V.EMMA, V.AVA, V.ANA];

async function synthesizeClip(key, voiceName, rate, text) {
  const outPath = path.join(OUT_DIR, `${key}.mp3`);
  const candidates = [voiceName, ...FALLBACK_VOICES.filter((v) => v !== voiceName)];

  for (let attempt = 0; attempt < 4; attempt++) {
    const chosenVoice = attempt < 2 ? candidates[0] : candidates[Math.min(candidates.length - 1, attempt - 1)];
    try {
      const tts = new MsEdgeTTS();
      await tts.setMetadata(chosenVoice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(text, {
        pitch: '+0Hz',
        rate,
        volume: '+18%'
      });
      const chunks = [];
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Stream timeout')), 15000);
        audioStream.on('data', (c) => chunks.push(c));
        audioStream.on('end', () => { clearTimeout(timer); resolve(); });
        audioStream.on('error', (err) => { clearTimeout(timer); reject(err); });
      });
      const buf = Buffer.concat(chunks);
      if (buf.length < 3000) throw new Error(`Audio too tiny (${buf.length} bytes)`);
      fs.writeFileSync(outPath, buf);
      return { key, voice: chosenVoice, bytes: buf.length };
    } catch (err) {
      if (attempt === 3) throw new Error(`${key}: ${err.message}`);
      await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
    }
  }
}

async function main() {
  const onlyMissing = process.argv.includes('--missing');
  const allEntries = Object.entries(CLIPS);
  const entries = onlyMissing
    ? allEntries.filter(([key]) => {
        const p = path.join(OUT_DIR, `${key}.mp3`);
        return !fs.existsSync(p) || fs.statSync(p).size <= 3000;
      })
    : allEntries;

  console.log(`Generating ${entries.length} expressive neural voice clips (${onlyMissing ? 'missing-only' : 'all'}, 96kbps, pitch=+0Hz, volume=+18%)...`);
  let done = 0;
  let failed = 0;
  const failures = [];
  let cursor = 0;

  async function worker() {
    while (cursor < entries.length) {
      const idx = cursor++;
      const [key, [voice, rate, text]] = entries[idx];
      try {
        await synthesizeClip(key, voice, rate, text);
        done++;
        if (done % 25 === 0 || done === entries.length) {
          console.log(`Progress: ${done}/${entries.length}`);
        }
      } catch (e) {
        failed++;
        failures.push(e.message);
        console.error('FAIL:', e.message);
      }
    }
  }

  await Promise.all([worker(), worker(), worker(), worker()]);
  console.log(`Completed. Generated: ${done}, Failed: ${failed}`);
  if (failed > 0) {
    console.error('Failures:', failures);
    process.exit(1);
  }
}

main();
