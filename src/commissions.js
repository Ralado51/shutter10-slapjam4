// SHUTTER 10 — All 5 Escalating 1924 Portrait Studio Commissions
// Every commission lasts exactly 10.00 seconds of real optical exposure.

export const COMMISSIONS = [
  // =========================================================================
  // PLATE 01 — LORD PEMBERTON'S PORTRAIT (Parlor: Drafts + Cat Sneeze + Pigeons)
  // =========================================================================
  {
    id: 1,
    code: "PLATE 01",
    client: "LORD PEMBERTON",
    venue: "Grand Velvet Parlor",
    bg: "bg_parlor",
    brief: "HOLD his toupee in drafts · TAP the cat before it sneezes · SWIPE pigeons!",
    hazards: {
      toupee: {
        active: true,
        gusts: [
          { start: 1.3, end: 3.1, dir: 1, strength: 1.0 },
          { start: 4.9, end: 6.8, dir: -1, strength: 1.15 },
          { start: 7.9, end: 9.6, dir: 1, strength: 1.25 },
        ],
      },
      cat: {
        active: true,
        x: 0.78,
        y: 0.76,
        scale: 0.42,
        hasPedestal: true,
        sneezes: [3.0, 6.7],
      },
      pigeons: [
        { time: 2.3, fromLeft: true, y: 0.24, speed: 0.32 },
        { time: 5.7, fromLeft: false, y: 0.34, speed: 0.36 },
        { time: 8.3, fromLeft: true, y: 0.28, speed: 0.38 },
      ],
    },
    subjects: [{ type: "duke", x: 0.42, y: 0.72, scale: 0.98 }],
    quotes: {
      perfect: "\"Magnificent! My powdered curls look regal and Mr. Fluffers didn't budge a whisker!\"",
      good: "\"Quite dignified indeed! Only the slightest blur — I shall hang it in the west wing.\"",
      toupee: "\"GOOD HEAVENS! My toupee looks like a ghostly soufflé orbiting my bald scalp!\"",
      cat: "\"Mr. Fluffers sneezed straight into the fourth dimension! He's an orange hurricane!\"",
      pigeon: "\"Why is there a smeared metropolitan pigeon photobombing my aristocratic brow?!\"",
      disaster: "\"Preposterous! This looks like a haunted haystack exploded in a wind tunnel!\"",
    },
  },

  // =========================================================================
  // PLATE 02 — THE ROYAL WEDDING CAKE (Conservatory: Leaning Cake + Champagne + Bees)
  // =========================================================================
  {
    id: 2,
    code: "PLATE 02",
    client: "ROYAL WEDDING CAKE",
    venue: "Sunlit Conservatory",
    bg: "bg_conservatory",
    brief: "HOLD & steady the leaning cake · TAP fizzing champagne cork · SWIPE bees!",
    hazards: {
      cake: {
        active: true,
        x: 0.58,
        y: 0.62,
        scale: 1.02,
        tilts: [
          { start: 1.0, end: 3.4, dir: 1, force: 0.95 },
          { start: 4.3, end: 6.7, dir: -1, force: 1.1 },
          { start: 7.4, end: 9.7, dir: 1, force: 1.2 },
        ],
      },
      champagne: {
        active: true,
        x: 0.21,
        y: 0.76,
        fizzes: [2.4, 6.1, 8.4],
      },
      bees: [
        { time: 1.8, fromLeft: true, y: 0.32, speed: 0.34 },
        { time: 4.8, fromLeft: false, y: 0.44, speed: 0.38 },
        { time: 7.9, fromLeft: true, y: 0.26, speed: 0.4 },
      ],
    },
    subjects: [],
    quotes: {
      perfect: "\"Sublime! Not a single sugar rose quivered — the Duchess will weep with joy!\"",
      good: "\"Lovely composition! Just a charming hint of celebratory shimmer on the frosting.\"",
      cake: "\"The wedding cake looks like the Leaning Tower of Buttercream! The bride is sideways!\"",
      champagne: "\"You captured a nuclear champagne eruption right across four tiers of marzipan!\"",
      bee: "\"Why are there glowing yellow zig-zag bee spirals scribbled all over the royal icing?!\"",
      disaster: "\"A confectionery catastrophe! The pastry chef has fainted onto the marble!\"",
    },
  },

  // =========================================================================
  // PLATE 03 — MADAME VELVET'S OPERA (Theater: Slipping Hat + Blink Birdie + Stage Rival)
  // =========================================================================
  {
    id: 3,
    code: "PLATE 03",
    client: "MADAME VELVET",
    venue: "Grand Parisian Opera",
    bg: "bg_opera",
    brief: "HOLD her slipping opera hat · TAP the brass birdie before she blinks · SWIPE rival!",
    hazards: {
      divaHat: {
        active: true,
        slips: [
          { start: 1.2, end: 3.2, dir: 1, force: 1.0 },
          { start: 5.0, end: 7.0, dir: -1, force: 1.18 },
          { start: 8.1, end: 9.7, dir: 1, force: 1.25 },
        ],
      },
      blink: {
        active: true,
        blinks: [2.8, 6.4, 8.7],
      },
      rivals: [
        { time: 2.0, side: "left", y: 0.56, duration: 2.6 },
        { time: 5.6, side: "right", y: 0.54, duration: 2.6 },
        { time: 7.8, side: "left", y: 0.58, duration: 2.2 },
      ],
    },
    subjects: [{ type: "diva", x: 0.5, y: 0.72, scale: 1.0 }],
    quotes: {
      perfect: "\"BRAAAVO! Luminous! Put my portrait on every boulevard poster in Paris!\"",
      good: "\"Magnifique! A touch of theatrical motion only adds to my diva mystique!\"",
      divaHat: "\"Mon Dieu! My peacock chapeau slid off like a melted pheasant!\"",
      blink: "\"You photographed me with my eyes shut like I'm napping during Act III!\"",
      rival: "\"WHO LET THAT MUSTACHIOED BARITONE PHOTOBOMB MY OPERA PORTRAIT?!\"",
      disaster: "\"Scandalous! Cancel the premiere and bring me my smelling salts!\"",
    },
  },

  // =========================================================================
  // PLATE 04 — FAMILY REUNION OF 1924 (Manor: Snoozing Uncle + Baby Pip + Cat + Pigeons)
  // =========================================================================
  {
    id: 4,
    code: "PLATE 04",
    client: "THE BARNABY FAMILY",
    venue: "Victorian Manor Parlor",
    bg: "bg_manor",
    brief: "HOLD Uncle Barnaby upright · TAP Baby Pip's rattle · BOOP cat · SWIPE pigeons!",
    hasParlorTable: true,
    hazards: {
      uncle: {
        active: true,
        x: 0.38,
        y: 0.67,
        scale: 0.94,
        nods: [
          { start: 1.1, end: 3.3, dir: -1, force: 1.0 },
          { start: 4.5, end: 6.7, dir: 1, force: 1.15 },
          { start: 7.5, end: 9.6, dir: -1, force: 1.2 },
        ],
      },
      baby: {
        active: true,
        x: 0.74,
        y: 0.76,
        scale: 0.58,
        fusses: [2.2, 5.6, 8.2],
      },
      cat: {
        active: true,
        x: 0.19,
        y: 0.83,
        scale: 0.34,
        hasPedestal: false,
        sneezes: [4.0, 7.6],
      },
      pigeons: [
        { time: 3.1, fromLeft: false, y: 0.24, speed: 0.36 },
        { time: 6.7, fromLeft: true, y: 0.28, speed: 0.4 },
      ],
    },
    subjects: [],
    quotes: {
      perfect: "\"A miracle! Great-Uncle stayed awake AND Baby Pip beamed like an angel!\"",
      good: "\"Charming family heirloom — looks just like our actual chaotic Sundays!\"",
      uncle: "\"Great-Uncle Barnaby slumped sideways into a sepia blur! He's practically horizontal!\"",
      baby: "\"Baby Pip turned into a wailing blur with four tiny flapping arms!\"",
      cat: "\"The manor cat sneezed so hard it fogged the left half of our family heirloom!\"",
      pigeon: "\"How on earth did a pigeon fly straight through our mahogany parlor?!\"",
      disaster: "\"Goodness gracious — not one member of the Barnaby family remained solid!\"",
    },
  },

  // =========================================================================
  // PLATE 05 — THE HAUNTED SEANCE (FINALE: Ghosts + Floating Crystal Ball + Drafts + Cat!)
  // =========================================================================
  {
    id: 5,
    code: "PLATE 05",
    client: "HAUNTED SÉANCE",
    venue: "Candlelit Séance Salon",
    bg: "bg_seance",
    brief: "FINALE! SWIPE ghosts away · HOLD floating crystal ball & wig · BOOP spooked cat!",
    isFinale: true,
    hasParlorTable: true,
    hazards: {
      toupee: {
        active: true,
        gusts: [
          { start: 2.2, end: 4.0, dir: 1, strength: 1.2 },
          { start: 6.8, end: 9.2, dir: -1, strength: 1.35 },
        ],
      },
      crystalBall: {
        active: true,
        x: 0.77,
        y: 0.81,
        levitates: [
          { start: 1.3, end: 3.4, force: 1.05 },
          { start: 5.1, end: 7.2, force: 1.2 },
          { start: 8.1, end: 9.7, force: 1.3 },
        ],
      },
      cat: {
        active: true,
        x: 0.19,
        y: 0.82,
        scale: 0.35,
        hasPedestal: false,
        sneezes: [4.2, 7.9],
      },
      ghosts: [
        { time: 1.5, fromLeft: true, y: 0.34, speed: 0.33 },
        { time: 3.8, fromLeft: false, y: 0.27, speed: 0.36 },
        { time: 6.0, fromLeft: true, y: 0.42, speed: 0.38 },
        { time: 8.0, fromLeft: false, y: 0.3, speed: 0.42 },
      ],
    },
    subjects: [{ type: "duke", x: 0.48, y: 0.71, scale: 0.94 }],
    quotes: {
      perfect: "\"HA! Proof positive that ghosts are sheer poppycock! Crown this photographer at once!\"",
      good: "\"Remarkable composure! Only a faint ectoplasmic smudge near the velvet drapes.\"",
      ghost: "\"GREAT SCOTT! A cheerful bedsheet phantom photobombed my respectable parlor!!\"",
      crystalBall: "\"The crystal ball drifted across the portrait like a luminous haunted bowling ball!\"",
      toupee: "\"A poltergeist tried to abscond with my finest Parisian toupee!\"",
      cat: "\"Even Mr. Fluffers got spooked into an ethereal ginger mist!\"",
      disaster: "\"We have inadvertently photographed the entire Victorian afterlife at once!\"",
    },
  },
];
