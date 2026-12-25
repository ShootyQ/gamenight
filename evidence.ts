// Each row holds ten alternatives. A leading + marks Roast, ++ marks After Dark.
const rows = [
  [
    "🧹",
    "a vacuum full of glitter|the good broom|a mop with bangs|the world’s tiniest dustpan|a robot vacuum wearing a cape|a feather duster on a leash|six feet of dryer lint|a bottle of floor polish|an orphaned broom handle|a bucket labeled Steve",
  ],
  [
    "🍴",
    "a bent soup spoon|a gravy boat|an egg timer|an ice cube tray|a jar of spare forks|a waffle iron|a tiny whisk|a toaster with one setting|a left-handed spatula|a cast-iron skillet",
  ],
  [
    "🛋",
    "a recliner handle|a lampshade|a squeaky ottoman|a couch cushion|a carpet square|a TV remote with no buttons|a floral footstool|the living room curtains|a ceramic doorstop|a beanbag chair",
  ],
  [
    "🛁",
    "a toilet plunger|a rubber bath mat|a shower curtain|a toothbrush holder|a porcelain soap dish|a monogrammed hand towel|a bathtub plug|a bottle of bubble bath|a family-size loofah|a spare toilet seat",
  ],
  [
    "🏠",
    "a ceiling fan blade|a cuckoo clock|a house key made of wood|a mushroom night-light|a brass doorbell|a three-story birdhouse|a mailbox flag|a thermostat set to 92|a laundry basket|a pineapple welcome mat",
  ],

  [
    "🍗",
    "a rotisserie chicken|a pocketful of hot dogs|a single meatball|a foot-long fish stick|a ham carved into a swan|three breakfast sausages|an emergency hamburger|a brick of tofu|a smoked turkey leg|a suspiciously square egg",
  ],
  [
    "🥒",
    "a cucumber in a velvet bag|an angry-looking turnip|a jar of pickle juice|an onion with a bite missing|a family of baby carrots|a heart-shaped potato|two ears of corn|a head of cabbage|a decorative radish|a wheelbarrow of zucchini",
  ],
  [
    "🍰",
    "a wedding cake|one jelly bean|a dozen donut holes|a bag of marshmallows|a pie with a tiny door|an unfinished birthday cupcake|a chocolate bust of the principal|a tub of frosting|a blueberry muffin|a frozen cheesecake",
  ],
  [
    "🧀",
    "a wheel of cheese|a suitcase of yogurt|a fondue fountain|a tower of butter|a gallon of mayonnaise|a sheet of lasagna|a breadstick the size of a bat|a bag of spaghetti|a stale tortilla|a pyramid of crackers",
  ],
  [
    "🥤",
    "a mug of lukewarm cocoa|a pink lemonade slush|a carton of goat milk|six gallons of prune juice|a bucket of iced tea|a bottle of bright blue soda|a thermos of broth|a garlic smoothie|++a bathtub of sangria|++a champagne tower",
  ],

  [
    "🐓",
    "a judgmental goose|a duck in a necktie|a pigeon with a pager|a rooster on jury duty|a parrot that knows your PIN|an emotional support turkey|a flamingo on wheels|a very punctual pelican|a sleepy owl|a seagull with a receipt",
  ],
  [
    "🐐",
    "a goat named Linda|a miniature horse|a pig wearing suspenders|a sheep with a perm|a cow in rain boots|a donkey with excellent posture|an alpaca on vacation|a runaway llama|a prize bull|a bison with a comb-over",
  ],
  [
    "🐿",
    "a squirrel in witness protection|a raccoon named Gary|a hedgehog on a mission|a groundhog with a sunburn|a possum playing chess|a beaver who owes you money|a skunk wearing cologne|a sloth on roller skates|a moose with stage fright|a bat in pajamas",
  ],
  [
    "🐠",
    "a lobster with a lawyer|a goldfish in a teapot|a very polite shark|a blue crab|an octopus in mittens|an eel in a sock|a shrimp on a treadmill|a retired dolphin|a seal with a whistle|a sea turtle in a hurry",
  ],
  [
    "🐾",
    "a hamster with a mortgage|a cat that only speaks French|a dachshund in disguise|a chinchilla in slippers|a guinea pig called Kevin|a rabbit with an ankle monitor|a gecko wearing glasses|a python in a scarf|a frog with a crown|a tarantula in tap shoes",
  ],

  [
    "🔧",
    "a rusty wrench|a cordless drill|a magnetic screwdriver|a rubber mallet|a tape measure stuck at 4 inches|a bucket of nails|a toolbox without a bottom|a spirit level|a tiny anvil|a left-handed hammer",
  ],
  [
    "🌱",
    "a leaf blower|a garden hose|a golden shovel|a lawn mower engine|a bag of grass clippings|a pitchfork|a riding mower seat|a cactus watering kit|a rake with one tooth|a hedge trimmer",
  ],
  [
    "🔦",
    "a spotlight|an extension cord|a lantern full of fireflies|a broken flashlight|a car battery|a disco ball motor|a solar panel|a light switch|a portable generator|a very long charging cable",
  ],
  [
    "📡",
    "a satellite dish|a metal detector|a walkie-talkie|a pocket calculator|a smoke machine|a fax machine|a police scanner|a label maker|a karaoke microphone|a pager that won’t stop buzzing",
  ],
  [
    "🪜",
    "a folding ladder|a safety cone|a fire extinguisher|a roll of duct tape|a paint roller|a bolt cutter|a jackhammer|a traffic light|a forklift key|a cement mixer",
  ],

  [
    "🎩",
    "a cowboy hat|a bicycle helmet|a powdered wig|a bonnet with flames|a marching band hat|a diving helmet|a tiny top hat|a shower cap|a Viking helmet|a foam crown",
  ],
  [
    "👞",
    "one glass slipper|a pair of wooden clogs|a left ski boot|neon bowling shoes|a size 22 sneaker|a pair of flippers|a steel-toed sandal|two right boots|a tiny ballet shoe|a worn-out flip-flop",
  ],
  [
    "👗",
    "a wedding dress|a tuxedo with shorts|a bathrobe|a beekeeper suit|a sequined jumpsuit|a marching band uniform|a reversible poncho|a prom dress|a referee shirt|an inflatable dinosaur costume",
  ],
  [
    "👜",
    "a briefcase full of pockets|a purse shaped like a trout|a belt with a cup holder|a gold pocket watch|a plastic tiara|a banana-shaped backpack|a polka-dot bow tie|a rhinestone fanny pack|a novelty wristband|a pair of opera gloves",
  ],
  [
    "🕶",
    "a monocle|an oversized scarf|a pair of earmuffs|a fake mustache|a silk eye mask|a clip-on nose ring|a bow tie for a cat|a pair of ski goggles|a feather boa|a reversible beard",
  ],

  [
    "📜",
    "a deed to the moon|a license to yodel|a cease-and-desist letter from a zoo|a pardon signed in crayon|a treaty with the squirrels|a permit to sneeze|a warrant for a scarecrow|a patent for soup|a contract written on toast|a marriage certificate for two lawn chairs",
  ],
  [
    "✉",
    "a handwritten apology to the mayor|a letter from the future|a postcard from your basement|a thank-you note from a ghost|a ransom note for a sandwich|a rejection letter from clown school|a love letter to a bus driver|a formal complaint about gravity|a warning from the tooth fairy|a wedding invitation addressed to nobody",
  ],
  [
    "📋",
    "a list of suspicious grandpas|a map to the nearest bathroom|a treasure map drawn on a napkin|a diagram of a haunted fridge|a guest list for a secret barbecue|a diary of elevator rides|a spreadsheet of neighborhood gossip|a blueprint for a second basement|a menu with only one item|a flight plan for a trampoline",
  ],
  [
    "🧾",
    "a receipt for 90 pizzas|a bill for invisible services|a coupon for one free excuse|a parking ticket from 1890|a lottery ticket with teeth marks|a check payable to a duck|a lifetime supply of overdue notices|an invoice for bottled air|a refund slip for a wedding|a tax return for a houseplant",
  ],
  [
    "📁",
    "a fake report card|an honorary doctorate in snacks|a passport for a potato|a driver’s license for a baby|a diploma from spy camp|a recipe marked classified|a resignation letter from Santa|a binder of alibis|++a prenuptial agreement on a bar coaster|++an unsigned divorce settlement",
  ],

  [
    "🩺",
    "a stethoscope|a blood pressure cuff|a forehead thermometer|a tongue depressor|a tuning fork|a reflex hammer|a hearing test chart|an otoscope|a box of exam gloves|a pocket eye chart",
  ],
  [
    "🩹",
    "a box of cartoon bandages|a first aid kit|a roll of gauze|a sling for a pinky|an ice pack|a cast covered in signatures|a neck brace|a knee sleeve|a splint shaped like a banana|a giant cotton swab",
  ],
  [
    "🦷",
    "a spare set of dentures|a dental mirror|a mold of your teeth|a retainer case|a floss dispenser|a tiny dentist chair|a tube of bacon toothpaste|a jar of loose baby teeth|a dental bib|a souvenir wisdom tooth",
  ],
  [
    "🏥",
    "a hospital gown|a plastic model of a spine|a pair of crutches|a wheelchair horn|a doctor’s bag|a portable privacy screen|an X-ray of a shoe|a model skeleton|a surgical cap|a hospital wristband",
  ],
  [
    "💊",
    "a tub of gummy vitamins|a bottle of cough drops|a pill organizer full of mints|a jar of muscle rub|a bag of tongue-shaped lozenges|an emergency inhaler case|a nasal strip|a packet of electrolyte powder|a roll of medical tape|a hot water bottle",
  ],

  [
    "⚽",
    "a deflated soccer ball|a bowling ball|a tennis racket|a trophy for last place|a baseball glove|a curling stone|a foam finger|a bent golf club|a bicycle seat|a wrestling belt",
  ],
  [
    "🧸",
    "a teddy bear in handcuffs|a dollhouse bathtub|a stuffed ferret|a wind-up chicken|a toy train|a box of plastic soldiers|a bag of marbles|a toy cash register|a talking puppet|a dinosaur puzzle",
  ],
  [
    "🪁",
    "a tangled kite|a pogo stick|a unicycle|a pair of stilts|a tandem bicycle|a skipping rope|a hula hoop|a trampoline spring|a rusty scooter|a skateboard with no wheels",
  ],
  [
    "🎵",
    "a kazoo|a broken banjo|a shiny tuba|a single drumstick|a cowbell|a slide whistle|a tiny accordion|a harmonica|a recorder from third grade|a pair of maracas",
  ],
  [
    "⛺",
    "a tent for one|a sleeping bag for three|a compass pointing south|a folding canoe|a pool noodle|a life jacket|a fishing net|a paddle with a bite mark|an inflatable flamingo|a snow sled",
  ],

  [
    "🔮",
    "a crystal ball showing tomorrow’s lunch|a jar of thunder|a cursed doorbell|a box of spare shadows|a key to yesterday|a ghost in a sandwich bag|a bag of slightly used wishes|a tiny black hole|a miniature thunderstorm|a haunted air fryer",
  ],
  [
    "🛸",
    "a parking pass for Mars|a UFO cup holder|a souvenir alien footprint|a moon rock with a barcode|a time machine stuck on Tuesday|a map of the sun|a bucket of zero gravity|a robotic eyebrow|a spare planet|a spaceship learner’s permit",
  ],
  [
    "🗿",
    "a life-size statue of your mail carrier|a concrete garden gnome|a wax replica of your elbow|a portrait of a sad shrimp|a tiny bronze statue of a sneeze|a marble bust of a hamster|a trophy shaped like a foot|a cardboard cutout of your dentist|a velvet painting of a forklift|a sculpture made of soap",
  ],
  [
    "📦",
    "a crate marked “definitely empty”|a bag of identical left socks|a jar of celebrity bathwater|a can of premium silence|a box of expired confetti|a gallon of artificial tears|a briefcase of collected yawns|a shoebox full of tiny doors|a barrel of fake snow|a bag of individually numbered peas",
  ],
  [
    "🎪",
    "a miniature carnival ride|a circus cannon for bread|a portable applause sign|a ticket to your own surprise party|a trapdoor with no floor|a motel for ants|a foghorn that whispers|a suitcase that purrs|a chandelier made of spoons|a vending machine for excuses",
  ],

  [
    "📸",
    "your kindergarten portrait|a blurry selfie with a parking meter|a photo album of empty rooms|a framed photo of your boss|your first school ID|a picture of your neighbor’s shoes|a photo of you asleep at a wedding|a portrait of your imaginary friend|a snapshot of your worst haircut|a signed photo of your own thumb",
  ],
  [
    "📓",
    "a diary with no vowels|your childhood poetry collection|a book of fake compliments|your secret snack inventory|a list of people you owe lunch|a comic about your feet|your audition tape|a scrapbook of failed recipes|a list of excuses for being late|a notebook of imaginary arguments",
  ],
  [
    "🧦",
    "a lucky sock|a jar of spare buttons|a blanket named Phil|your old lunch box|a collection of fingernail stickers|a childhood security pillow|a pair of bunny slippers|a hairbrush with a name tag|a mug reading “World’s Okayest Cousin”|a bag of retired shoelaces",
  ],
  [
    "💌",
    "+a list of relatives ranked by cooking|+a diagram of Dad’s bald spot|+a recording of your own snoring|+a wig made from family haircuts|+an apology to your ex|+your secret family rankings|+a fake invitation to avoid dinner|+a receipt for rented friends|+a list of everyone’s worst habits|+a backup birthday gift labeled “whoever”",
  ],
  [
    "💍",
    "++a motel key from your honeymoon|++a bachelor party waiver|++a bar tab longer than a scarf|++your backup wedding ring|++a cocktail called Poor Judgment|++a hangover kit|++your ex’s engagement photos|++a guide to flirting at tax seminars|++a stash of honeymoon coupons|++a pillow embroidered “It’s complicated”",
  ],
] as const;
export function level(s: string) {
  return s.startsWith("++") ? 2 : s.startsWith("+") ? 1 : 0;
}
const clean = (s: string) => s.replace(/^\++/, "");
export const objects = rows.flatMap(([icon, line], i) =>
  line
    .split("|")
    .map((s) => ({
      icon,
      name: clean(s),
      level: level(s),
      cat: Math.floor(i / 5),
    })),
);
function pack(rows: string[]) {
  return rows.flatMap((line) =>
    line.split("|").map((s) => ({ text: clean(s), level: level(s) })),
  );
}
// Modifiers are captions attached to evidence tags.
const groups = [
  [
    "0123456789",
    "Technically haunted|Confiscated twice|Mentioned in a prophecy|Under police protection|Recently knighted|The pride of Ohio|Last seen in a parade|Banned in Belgium|On loan from Grandma|The subject of a documentary",
  ],
  [
    "0123456789",
    "Suspiciously warm|Priceless to one man|On the honor roll|Seen on local news|Missing since Tuesday|Wanted in three counties|Owned by a billionaire|The last of its kind|Identified by a psychic|Part of a custody dispute",
  ],
  [
    "2",
    "Fluent in Italian|Wearing a wire|Wanted for tax fraud|Craving attention|Trained to applaud|Running for mayor|Making intense eye contact|Recently divorced|Allergic to jazz|Refusing to testify",
  ],
  [
    "1",
    "Half eaten|Dipped in ranch|Covered in edible gold|Served at a state dinner|Marinated in soda|Tastes like soap|Deep fried twice|Frozen since 1986|Sprinkled with glitter|Rated five stars by ants",
  ],
  [
    "0346789",
    "Aggressively bedazzled|Covered in mayonnaise|Wrapped in bacon|Freshly painted purple|Smells like a bowling alley|Stuffed in a duffel bag|Handmade by monks|Polished to a mirror finish|Decorated with macaroni|Dripping with maple syrup",
  ],
  [
    "0378",
    "Industrial strength|Still making noises|Powered by a potato|Missing a safety label|Bluetooth enabled|Only works in the dark|Recalled for excessive charm|Equipped with a panic button|Voice activated|Runs on applause",
  ],
  [
    "045679",
    "Autographed by your mother|Bearing the royal seal|Stamped “Return to sender”|Inspected by customs|Marked as evidence|Signed by a mysterious Steve|Initialed by the principal|Found in a safe|Covered in tiny fingerprints|Secretly auctioned online",
  ],
  [
    "03456789",
    "Government issued|Bought at a funeral|Financed over 30 years|Fresh from lost and found|Still under warranty|Priced at one million dollars|Gift wrapped by a stranger|Delivered by drone|Made entirely of chocolate|Purchased with arcade tickets",
  ],
  [
    "0123456789",
    "+Smells like your brother’s car|+Involved in the family feud|+More popular than Dad|+Your aunt’s sole inheritance|+Loudly disowned by Grandpa|+Uninvited from Thanksgiving|+A gift from your least favorite cousin|+Featured in Mom’s group chat|+The reason for family therapy|+Mentioned in your sibling’s will",
  ],
  [
    "0123456789",
    "++Named in divorce papers|++Last seen at a singles bar|++Found on a honeymoon cruise|++Paid for with alimony|++Part of a regrettable bet|++Listed on your dating profile|++A gift from an ex|++Found after karaoke happy hour|++Ruined a bachelor party|++The reason for a very awkward brunch",
  ],
];
export const mods = groups.flatMap(([tags, row]) =>
  pack([row]).map((x) => ({ ...x, tags })),
);
export const scenes = pack([
  "Airport security opened your suitcase|The police searched your trunk|A customs officer checked your pockets|A flight attendant opened the overhead bin|A taxi driver found your bag|A train conductor checked under your seat|The border patrol stopped your camper|A cruise director inspected your cabin|A pilot opened your parachute bag|A bus driver emptied your backpack",
  "Your principal inspected your locker|The librarian opened your book return|Your music teacher opened the piano|The lunch lady checked your tray|The class pet dug up your time capsule|A coach inspected your gym bag|Your science fair volcano erupted|The yearbook committee found your donation|Your teacher collected your homework|A substitute opened your pencil case",
  "Your boss opened your desk|An intern checked the office fridge|Your video call background collapsed|Your retirement cake split open|The copier jammed during your presentation|The office gift exchange got weird|The elevator stopped on your floor|Your manager opened the suggestion box|Your job application included a surprise package|A coworker unwrapped your lunch",
  "Your neighbor checked their doorbell camera|The HOA opened your garage|The mail carrier inspected your mailbox|Your landlord checked the attic|The plumber cleared your drain|Your dog dug up the yard|Your robot vacuum emptied itself|A repair crew opened your walls|Your movers dropped a box|The babysitter opened the freezer",
  "The best man opened the ring box|The birthday piñata broke|The magician pulled something from your hat|The DJ checked your song request|Your holiday stocking fell down|Your wedding guests opened their favors|The parade float broke in half|The talent show curtain went up|The surprise party guests opened your closet|The graduation speaker checked the podium",
  "The aquarium staff inspected your cooler|A park ranger checked your tent|Your fishing net came up full|A lifeguard opened your beach bag|Your canoe washed ashore|The ski patrol inspected your sled|Tourists found your picnic basket|A bear returned your supplies|The nature documentary zoomed in on you|The zoo checked the penguin enclosure",
  "The museum opened your donated chest|The mayor unveiled your monument|The town buried your time capsule|A news crew visited your kitchen|The pastor opened the donation box|A judge inspected your briefcase|The bank opened your safe deposit box|The fire department rescued your luggage|The dentist checked your mouth|An auctioneer opened your storage unit",
  "Your grocery delivery arrived|A pizza chef checked your online order|The fortune cookie cracked open|The bakery displayed your custom order|A diner served your breakfast special|The farmers market inspected your stall|A restaurant critic lifted the lid|The drive-through read back your order|The chef opened your mystery basket|Your vending machine finally worked",
  "+Your sibling leaked your wish list|+Grandma checked your laundry|+Your dad opened his birthday gift|+Your family searched your secret drawer|+Mom checked your midnight snack stash|+Your cousin revealed your side hustle|+Your aunt unpacked your reunion souvenirs|+Grandpa discovered your emergency kit|+The family group chat saw your shopping cart|+Your in-laws checked the guest bedroom",
  "++Your date emptied your glove box|++Your ex returned your belongings|++Your divorce lawyer opened the file|++The bartender returned your lost property|++Your honeymoon suite came with extras|++Your accountant questioned your deductions|++The casino returned your deposit|++Your dating profile listed your hobbies|++The wedding planner exposed your backup plan|++Your anniversary dinner came with a surprise",
]);
// A literal phrase, a word count, or a performance challenge for the jury.
export const tasks = pack([
  "=as the prophecy foretold|=in this economy|=medically necessary|=technically legal|=for science|=grandma approved|=due to budget cuts|=according to my dentist|=under new management|=nothing to declare",
  "=mistakes were made|=on a Tuesday|=per my last email|=free shipping|=the duck knows|=on live television|=strictly business|=my emotional support|=nobody panic|=for tax purposes",
  "=in my defense|=do not microwave|=limited edition|=for the children|=we had a coupon|=it was on sale|=trust the process|=purely decorative|=some assembly required|=zero regrets",
  "#5|#6|#7|#8|#9|#10|#11|#12|#13|#14",
  "Sound like a pirate|Pitch this as a business|Give a weather report|Blame a time traveler|Make yourself the hero|Write a tiny poem|Explain it like a sports announcer|Apologize to an animal|Invent a ridiculous new law|Claim you saved the planet",
  "Speak like a royal|Explain it to a toddler|Give your acceptance speech|Invent a family tradition|Sell a miracle cure for boredom|Make it a movie trailer|Deliver a dramatic confession|Give a restaurant review|Pretend to be a robot|Make a terrible pun",
  "Start a conspiracy theory|Ask for a refund|Make an extravagant promise|Invent a new Olympic event|Pretend this happens every week|Advertise a holiday package|Sound like a disappointed parent|Narrate a nature documentary|Invent a superhero origin story|Describe a failed magic trick",
  "Offer an absurd bribe|Complain to management|Defend an imaginary friend|Sound like a nervous intern|Give a campaign speech|Explain a terrible DIY project|Blame a clerical error|Invent a new job title|Give a safety announcement|Turn it into a bedtime story",
  "+Blame another player|+Roast your own cooking|+Imitate a relative|+Beg to stay in the will|+Expose an embarrassing habit|+Describe your worst haircut|+=just like Dad|+=family discount|+=Mom was right|+=blame my cousin",
  "++Explain your worst first date|++Give a disastrous wedding toast|++Blame a hangover|++Pitch a dating app|++Describe an awkward honeymoon|++Bargain with your ex|++=open bar|++=my third marriage|++=happy hour|++=irreconcilable differences",
]);
