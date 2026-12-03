/* Easter eggs, cameos and references. Short original descriptions.
   type: cameo | post-credit | comic | prop | reference.  spoiler: true hides the text behind a reveal. */
window.MCU = window.MCU || {};
(function () {
  const E = [];
  function add(title, type, head, text, spoiler) { E.push({ id: "egg-" + (E.length + 1), title, type, head, text, spoiler: !!spoiler }); }

  // ---- Stan Lee cameos ----
  add("iron-man", "cameo", "Stan Lee as a 'Hugh Hefner' look-alike", "Tony mistakes Stan, who has women on each arm, for Hugh Hefner at a party.");
  add("incredible-hulk", "cameo", "Stan Lee drinks the wrong soda", "He drinks a bottle of soda contaminated with Banner's blood and gets gamma sickness, which leads the army to Bruce.");
  add("iron-man-2", "cameo", "Stan Lee as 'Larry King'", "Tony greets Stan at the Stark Expo as if he were Larry King.");
  add("thor", "cameo", "Stan Lee tries to lift Mjolnir", "Stan ties the hammer to his pickup truck and tries to pull it out. The truck's bed rips off.");
  add("first-avenger", "cameo", "Stan Lee as a WWII general", "At Steve's medal ceremony, Stan says he thought Steve would be taller.");
  add("avengers", "cameo", "Stan Lee on the news", "Stan is interviewed after the battle and dismisses the idea of superheroes in New York.");
  add("iron-man-3", "cameo", "Stan Lee judges a beauty pageant", "He holds up a perfect 10 score card.");
  add("dark-world", "cameo", "Stan Lee in the asylum", "Stan is a patient who asks Selvig to give his shoe back.");
  add("winter-soldier", "cameo", "Stan Lee as a museum guard", "At the Smithsonian he sees Steve's uniform is missing and says, \"I'm so fired.\"");
  add("gotg", "cameo", "Stan Lee on Xandar", "Rocket's scanner shows Stan chatting up a young woman.");
  add("age-of-ultron", "cameo", "Stan Lee says Excelsior", "A WWII veteran at the Avengers party drinks Thor's Asgardian liquor and is carried out shouting his catchphrase.");
  add("ant-man", "cameo", "Stan Lee as a bartender", "He appears in one of Luis's rambling stories.");
  add("civil-war", "cameo", "Stan Lee delivers to 'Tony Stank'", "As a FedEx courier, he mispronounces the name on a parcel.");
  add("doctor-strange", "cameo", "Stan Lee on a bus", "He laughs while reading Aldous Huxley's The Doors of Perception as the Mirror Dimension warps the street.");
  add("gotg2", "cameo", "Stan Lee with the Watchers", "He chats to a group of Watchers about his 'FedEx' days, suggesting all his cameos are one man.");
  add("homecoming", "cameo", "Stan Lee as Gary", "A neighbour shouts down at Peter from a window.");
  add("ragnarok", "cameo", "Stan Lee the barber", "He cuts Thor's hair on Sakaar with a buzzing, spinning gadget.");
  add("black-panther", "cameo", "Stan Lee at the casino", "He takes Ross's casino chips.");
  add("infinity-war", "cameo", "Stan Lee as a bus driver", "He drives Peter's school bus and makes a crack about kids and spaceships.");
  add("ant-man-wasp", "cameo", "Stan Lee's car shrinks", "His car is accidentally shrunk and he jokes about his wild 1960s.");
  add("captain-marvel", "cameo", "Stan Lee on the train", "He is rehearsing lines from Mallrats, a Kevin Smith film in which Stan Lee played himself.");
  add("captain-marvel", "reference", "A Marvel logo tribute to Stan", "The Marvel Studios logo at the start shows Stan Lee's own cameos.");
  add("endgame", "cameo", "Stan Lee's final cameo", "He drives past Camp Lehigh in 1970 telling people to make love, not war. It was his last on-screen cameo.");

  // ---- Infinity Stone & Thanos teases ----
  add("thor", "prop", "Infinity Gauntlet in Odin's vault", "A golden gauntlet can be seen in the vault. Hela later calls it a fake in Ragnarok.");
  add("first-avenger", "prop", "Tesseract hidden in Yggdrasil", "The Red Skull finds the Tesseract hidden behind a carving of the world tree from Thor.");
  add("avengers", "post-credit", "Thanos smiles", "The Other tells his master that attacking Earth means courting death, and Thanos turns and grins.", true);
  add("age-of-ultron", "post-credit", "\"Fine, I'll do it myself.\"", "Thanos puts on the Infinity Gauntlet after his minions keep failing.", true);
  add("age-of-ultron", "reference", "Thor's vision of the Stones", "Thor's vision leads him to work out that the Mind Stone is one of six Infinity Stones. It's the first time the set is explained on screen.");
  add("loki", "prop", "Infinity Stones as paperweights", "A TVA worker has a drawer full of Infinity Stones, and Loki is horrified to learn how little they matter there.");
  add("captain-marvel", "prop", "Goose swallows the Tesseract", "The 'cat' is a Flerken who coughs up the Tesseract on Fury's desk.", true);

  // ---- Hydra & S.H.I.E.L.D. ----
  add("winter-soldier", "reference", "Stephen Strange on Hydra's list", "Sitwell names Stephen Strange as a target of Project Insight, two years before Doctor Strange.");
  add("winter-soldier", "prop", "Fury's gravestone", "His fake grave quotes Ezekiel 25:17, a nod to Samuel L. Jackson's Pulp Fiction speech.");
  add("winter-soldier", "reference", "The elevator fight", "Steve asks if anyone wants to get out before a packed lift turns into a brawl. Endgame later replays the lift with a 'Hail Hydra' twist.");
  add("endgame", "reference", "'Hail Hydra'", "In the 2012 elevator, Steve whispers 'Hail Hydra' to Sitwell to get the sceptre.", true);
  add("wandavision", "reference", "Hydra and Stark adverts", "The sitcom commercials include a Stark Industries toaster, a Strücker watch and 'Hydra Soak' bath beads, all echoes of Wanda's past.");
  add("iron-man", "reference", "S.H.I.E.L.D.'s full name", "Coulson introduces himself from the Strategic Homeland Intervention, Enforcement and Logistics Division, and the acronym is a joke in itself.");

  // ---- Comic and franchise references ----
  add("first-avenger", "comic", "The original Human Torch", "A red android in a glass tube at the 1943 Stark Expo nods to Marvel's very first Human Torch.");
  add("iron-man-2", "prop", "Captain America's prototype shield", "Tony uses a half-finished round shield to prop up his particle accelerator.");
  add("iron-man-2", "reference", "Wakanda on Fury's map", "A S.H.I.E.L.D. map of hot spots in Tony's lab has Wakanda marked on it, eight years before Black Panther.");
  add("age-of-ultron", "reference", "Vibranium and Klaue", "Ultron gets his vibranium from arms dealer Ulysses Klaue, and the team traces it back to Wakanda, setting up Black Panther.");
  add("iron-man", "reference", "The Ten Rings", "Tony's kidnappers are the Ten Rings. Shang-Chi reveals the true leader 13 years later.");
  add("incredible-hulk", "cameo", "Lou Ferrigno", "The actor who played the 1970s TV Hulk has a cameo as a campus security guard. He also lends his voice to the Hulk's roars.");
  add("incredible-hulk", "reference", "A nod to the TV show", "Bruce watches an old Bill Bixby sitcom on TV. Bixby played Banner in the classic series.");
  add("homecoming", "reference", "Aaron Davis's nephew", "Donald Glover's Aaron Davis mentions he has a nephew in the neighbourhood, which is widely read as a nod to Miles Morales.");
  add("gotg", "cameo", "Howard the Duck", "Marvel's sarcastic duck appears in the Collector's museum, and later in the Endgame battle.");
  add("gotg", "cameo", "Cosmo the Spacedog", "The Soviet space dog sits in the Collector's museum and later joins the Guardians in Vol. 3.");
  add("gotg2", "cameo", "Old-school Ravagers", "Stakar Ogord and a crew of classic Guardians from the comics reunite in the post-credits.");
  add("ragnarok", "cameo", "Loki's stage play", "Asgard's theatre retells Loki's 'death' with famous cameo actors playing Loki, Thor and Odin.");
  add("ragnarok", "cameo", "Doctor Strange helps Thor", "Strange finds Thor and Loki in New York and opens portals for them, following on from Doctor Strange's mid-credits scene.");
  add("far-from-home", "cameo", "J. Jonah Jameson returns", "J.K. Simmons comes back to the role he played in the Raimi Spider-Man films, this time as a ranting online host.", true);
  add("no-way-home", "cameo", "Matt Murdock, attorney at law", "Charlie Cox's Daredevil catches a brick thrown at Peter's house.", true);
  add("no-way-home", "cameo", "Three Spider-Men", "Spider-Man from both earlier film series turns up to help Peter.", true);
  add("iron-man-2", "reference", "The Stark Expo kid", "A boy in an Iron Man mask who is saved by Tony was later confirmed by the filmmakers to be young Peter Parker.");
  add("endgame", "cameo", "Harley Keener at the funeral", "The boy who helped Tony in Iron Man 3 is now a teenager at Tony's funeral.", true);
  add("dark-world", "cameo", "Loki as Captain America", "Loki teases Thor by briefly turning into Captain America.");
  add("multiverse-of-madness", "cameo", "The Illuminati", "Earth-838's council includes Professor X, Captain Carter, Black Bolt, Captain Marvel (Maria Rambeau) and Mister Fantastic.", true);
  add("multiverse-of-madness", "post-credit", "Clea arrives", "A sorceress from the Dark Dimension pulls Strange into an incursion.", true);
  add("multiverse-of-madness", "cameo", "Bruce Campbell's 'Pizza Poppa'", "The Evil Dead star, an old friend of director Sam Raimi, is cursed by Strange to punch himself.");
  add("wandavision", "cameo", "Evan Peters as 'Pietro'", "The fake Pietro is played by the actor who played Quicksilver in the Fox X-Men films.", true);
  add("wandavision", "reference", "Sitcom openings", "Each episode copies a different era of classic US TV, from 1950s black-and-white to 2000s mockumentary.");
  add("loki", "cameo", "Throg, Thor as a frog", "A tiny frog version of Thor in a jar appears among the variants in the Void.");
  add("loki", "reference", "Thanos-copter", "A helicopter with Thanos's name on it lies wrecked in the Void, a nod to a deep-cut comics gag.");
  add("shang-chi", "cameo", "Wong vs Abomination", "Wong and Emil Blonsky fight in an underground cage match in Macau.");
  add("eternals", "cameo", "Eros and Pip", "Thanos's brother Eros and the troll Pip appear in the mid-credits.", true);
  add("eternals", "reference", "Blade's voice", "Mahershala Ali's Blade is heard speaking to Dane Whitman in the post-credits.", true);
  add("hawkeye", "reference", "Rogers: The Musical", "Clint watches a Broadway musical about the Battle of New York.");
  add("ms-marvel", "reference", "Mutation and the '90s theme", "Bruno says something is different in Kamala's genes, and a few notes of the 1990s X-Men cartoon theme play.", true);
  add("the-marvels", "post-credit", "Beast and the X-Men world", "Monica wakes up with Kelsey Grammer's Beast, who mentions Charles, and a Binary-style version of her mother.", true);
  add("she-hulk", "reference", "K.E.V.I.N.", "Jen breaks into Marvel Studios and argues with an AI called K.E.V.I.N. who makes all the decisions.");
  add("werewolf-by-night", "cameo", "Man-Thing", "The swamp creature, called Ted, is a key figure in the story.");
  add("holiday-special", "cameo", "Kevin Bacon", "Mantis and Drax 'kidnap' Kevin Bacon as Quill's Christmas present.");
  add("gotg3", "cameo", "Adam Warlock arrives", "The golden being teased in Vol. 2 finally shows up and goes from enemy to team-mate.");
  add("quantumania", "post-credit", "Council of Kangs", "Many Kang variants gather in a stadium, setting up a multiversal threat.", true);
  add("deadpool-wolverine", "cameo", "Heroes of the Void", "Elektra, Blade, X-23 and Gambit return from older Marvel films.", true);
  add("deadpool-wolverine", "cameo", "Johnny Storm?", "Chris Evans plays the Human Torch again, not Captain America.", true);
  add("brave-new-world", "reference", "Celestial Island", "Tiamut's giant stone body from Eternals is now the world's source of adamantium.");
  add("thunderbolts", "reference", "What the asterisk means", "The '*' in the title is a joke that pays off at the end: the team is renamed.", true);
  add("echo", "cameo", "Daredevil vs Echo", "Matt Murdock fights Maya Lopez in the first episode.");
  add("agatha", "reference", "'The Ballad of the Witches' Road'", "A creepy song from the show in which each verse leads the witches through a new trial.");
  add("endgame", "cameo", "Howard the Duck in the battle", "He appears briefly among the Ravagers in the final battle.");
  add("captain-marvel", "reference", "Blockbuster Video", "Carol crash-lands through the roof of a 1990s video rental store.");
  add("homecoming", "reference", "Captain America PSAs", "Old fitness videos of Captain America play in Peter's gym class.");
  // ---- Added November 2026 (Phase 5 finale and Phase 6) ----
  add("thunderbolts", "post-credit", "Two Avengers teams", "Fourteen months on, the New Avengers learn Sam Wilson has his own Avengers team and is suing them over the name.", true);
  add("ironheart", "comic", "Mephisto at last", "The demon fans had theorised about since WandaVision finally appears, played by Sacha Baron Cohen.", true);
  add("ironheart", "post-credit", "Zelma's magic shop", "Parker Robbins goes to Zelma Stanton's family shop looking for more magic.", true);
  add("fantastic-four", "comic", "H.E.R.B.I.E.", "The Four's little robot helper, first created for the 1978 cartoon, is part of the household and even switches off the TV in the credits.");
  add("fantastic-four", "comic", "The Future Foundation", "Sue's diplomacy runs through the Future Foundation, an idea taken from Jonathan Hickman's comics run.");
  add("fantastic-four", "comic", "Mole Man's Subterranea", "Harvey Elder agrees to shelter New Yorkers in his underground city.");
  add("fantastic-four", "post-credit", "The Fantastic Four Power Hour", "An in-universe cartoon intro shows comic villains such as the Red Ghost, Mad Thinker and Dragon Man, before H.E.R.B.I.E. switches it off.");
  add("fantastic-four", "post-credit", "Doom meets Franklin", "Four years later, Sue returns to find a man in a green hood with a metal mask sitting with her son.", true);
  add("eyes-of-wakanda", "reference", "The Hatut Zaraze", "Wakanda's secret agents (the 'War Dogs') are sent through history to bring stolen vibranium home.");
  add("marvel-zombies", "reference", "Back to the zombie world", "Picks up the reality from What If...?'s 'What If... Zombies?!' episode, and was Marvel Studios Animation's first TV-MA series.");
  add("wonder-man", "reference", "The Doorman Clause", "An in-universe Hollywood rule bans people with powers from working in films.");
  add("wonder-man", "cameo", "The Mandarin returns", "Ben Kingsley's Trevor Slattery revives his Mandarin persona to take the blame for Simon.", true);
  add("daredevil-ba-s2", "cameo", "Jessica Jones is back", "Krysten Ritter returns as the private eye from the Netflix era.");
  add("punisher-olk", "comic", "Ma Gnucci", "Judith Light plays the Punisher's crime-boss foe from the comics.");
  add("punisher-olk", "cameo", "Netflix faces", "Jason R. Moore (Curtis Hoyle) and Kelli Barrett (Maria Castle) return from Netflix's The Punisher.");
  add("brand-new-day", "reference", "Organic webs", "Peter's evolving powers let him shoot webs from his wrists, like Tobey Maguire's Spider-Man.");
  add("brand-new-day", "prop", "The Battle Van", "Frank Castle drives a comic-accurate Punisher Battle Van and lives on a houseboat called Golden Girl.");
  add("brand-new-day", "reference", "Banner's inhibitor", "Bruce's wrist inhibitor, first seen in Shang-Chi's mid-credits and explained in She-Hulk, helps Peter control his changes.");
  add("brand-new-day", "cameo", "Scorpion returns", "Michael Mando's Mac Gargan, last seen in Homecoming's mid-credits, is back.");
  add("brand-new-day", "post-credit", "Spidey Tracker", "Ned's app spots a new Spider-Man sighting and glitches as the map zooms out past Earth.", true);
  add("endgame", "reference", "Endgame: Encore", "A 2026 re-release added new end scenes connecting to Avengers: Doomsday.");
  add("visionquest", "comic", "Phineas Horton", "The 1939 inventor behind J.I.M. shares a name with the comics creator of the original Human Torch android.");
  add("visionquest", "cameo", "Old AI friends", "F.R.I.D.A.Y. and E.D.I.T.H. appear as AI personas.");
  add("visionquest", "post-credit", "Mount Wundagore", "Robert Downey Jr.'s Doom and Elizabeth Olsen's Wanda appear uncredited in the finale's mid-credits.", true);
  // ---- behind the scenes ----
  add("first-avenger", "prop", "Three shields", "Besides the hero shield, the props team made a polyurethane stunt shield and an ultrasoft one for Steve's back so accidents wouldn't hurt Chris Evans.");
  add("wandavision", "prop", "Agnes's brooch", "Costume designer Mayes C. Rubeo hid a medallion of three witches on Agnes's outfits as a clue that she was really Agatha.");
  add("multiverse-of-madness", "prop", "One Darkhold, two titles", "The props team made the Darkhold for WandaVision, then reused it in the film so the book stayed consistent.");
  add("fantastic-four", "comic", "The Thing's beard", "Ben Grimm's rocky beard comes from Fantastic Four #605 (2012).");
  add("wonder-man", "comic", "Three classic suits", "Simon's outfits nod to the green jumpsuit and jetpack (West Coast Avengers vol. 2 #12), the black-and-red suit (Avengers #253) and the red safari jacket (Avengers #167).");
  window.MCU.eggs = E;
})();
