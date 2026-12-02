// words.js: the dictionary LETTERFALL validates typed words against.
// A hand-picked list of common English words, 3 to 6 letters. No word here is
// copied from any dictionary file; each entry was chosen for playability.
export const WORDS = [
  "CAT", "DOG", "SUN", "MOON", "STAR", "FISH", "BIRD", "TREE", "ROCK", "WIND",
  "RAIN", "SNOW", "FIRE", "WAVE", "SAND", "LEAF", "BOOK", "DOOR", "BALL", "CAKE",
  "MILK", "RICE", "BEAN", "CORN", "APPLE", "GRAPE", "LEMON", "PEACH", "BERRY", "MELON",
  "HOUSE", "TABLE", "CHAIR", "LIGHT", "WATER", "EARTH", "OCEAN", "RIVER", "MOUNT", "CLOUD",
  "HEART", "DREAM", "SLEEP", "SMILE", "LAUGH", "DANCE", "MUSIC", "SONG", "VOICE", "SOUND",
  "HAPPY", "BRAVE", "QUICK", "BRIGHT", "GENTLE", "SIMPLE", "CLEVER", "STRONG", "GOLDEN", "SILVER",
  "PLANET", "COMET", "ROCKET", "GALAXY", "COSMOS", "ASTRO", "LUNAR", "SOLAR", "ORBIT", "METEOR",
  "GARDEN", "FLOWER", "FOREST", "JUNGLE", "DESERT", "ISLAND", "BEACH", "VALLEY", "MEADOW", "PRAIRIE",
  "WINTER", "SUMMER", "SPRING", "AUTUMN", "SEASON", "MORNING", "EVENING", "MIDNIGHT", "SUNSET", "SUNRISE",
  "LETTER", "WORD", "STORY", "POEM", "NOVEL", "MAGIC", "PUZZLE", "RIDDLE", "SECRET", "MYSTERY",
  "CASTLE", "BRIDGE", "TOWER", "MARKET", "SCHOOL", "LIBRARY", "MUSEUM", "THEATER", "CINEMA", "HOTEL",
  "DOCTOR", "TEACHER", "FARMER", "SINGER", "WRITER", "PAINTER", "DANCER", "RUNNER", "JUMPER", "SWIMMER",
  "TIGER", "LION", "EAGLE", "SHARK", "WHALE", "SNAKE", "HORSE", "RABBIT", "MONKEY", "PANDA",
  "BREAD", "BUTTER", "CHEESE", "HONEY", "SUGAR", "COFFEE", "TEA", "JUICE", "PIZZA", "PASTA",
  "RUN", "JUMP", "SWIM", "WALK", "PLAY", "SING", "READ", "WRITE", "THINK", "LEARN",
  "FAST", "SLOW", "HIGH", "LOW", "DEEP", "WIDE", "LONG", "SHORT", "BIG", "SMALL",
  "RED", "BLUE", "GREEN", "YELLOW", "ORANGE", "PURPLE", "PINK", "BLACK", "WHITE", "BROWN",
  "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE", "TEN",
  "LOVE", "HOPE", "LUCK", "FATE", "TIME", "LIFE", "SOUL", "MIND", "BODY", "WORLD",
  "GAME", "PLAY", "WIN", "LOSE", "SCORE", "POINT", "LEVEL", "PRIZE", "BONUS", "COMBO",
  "FALL", "DROP", "RISE", "FLY", "SOAR", "GLIDE", "SPIN", "TURN", "ROLL", "SLIDE",
  "KING", "QUEEN", "KNIGHT", "WIZARD", "DRAGON", "PHOENIX", "UNICORN", "GIANT", "ELF", "DWARF",
  "SWORD", "SHIELD", "ARMOR", "BATTLE", "HERO", "QUEST", "ADVENTURE", "TREASURE", "GOLD", "JEWEL",
  "CLOCK", "WATCH", "PHONE", "COMPUTER", "KEYBOARD", "MOUSE", "SCREEN", "BUTTON", "ROBOT", "LASER",
  "RAINBOW", "THUNDER", "LIGHTNING", "STORM", "BREEZE", "FROST", "EMBER", "FLAME", "SPARK", "GLOW",
  "APPLE", "BANANA", "ORANGE", "MANGO", "KIWI", "PEAR", "PLUM", "FIG", "DATE", "NUT",
  "HAT", "SHOE", "COAT", "DRESS", "GLOVE", "SCARF", "BOOT", "BELT", "RING", "CROWN",
  "EGG", "HEN", "COW", "PIG", "SHEEP", "GOAT", "DUCK", "FROG", "BEE", "ANT",
  "SKY", "SEA", "LAND", "HILL", "LAKE", "POND", "STREAM", "FALLS", "CLIFF", "CAVE",
  "ART", "INK", "PEN", "PAPER", "PAINT", "BRUSH", "CRAFT", "DESIGN", "STYLE", "COLOR",
  "JOY", "CALM", "PEACE", "TRUST", "PRIDE", "HONOR", "GLORY", "FAME", "POWER", "MAGIC",
  "GRAVITY", "ENERGY", "POWER", "FORCE", "MOTION", "SPEED", "RUSH", "DASH", "BOLT", "FLASH",
  "WINTER", "FROZEN", "MELTED", "BOILING", "STEAM", "SMOKE", "ASH", "DUST", "MUD", "CLAY",
  "NORTH", "SOUTH", "EAST", "WEST", "MAP", "ROAD", "PATH", "TRAIL", "JOURNEY", "VOYAGE",
  "FRIEND", "FAMILY", "MOTHER", "FATHER", "SISTER", "BROTHER", "BABY", "CHILD", "HUMAN", "PERSON",
  "CANDY", "SWEET", "SOUR", "BITTER", "SPICY", "SALTY", "FRESH", "TASTY", "YUMMY", "DELICIOUS",
  "CHAIR", "SOFA", "BED", "LAMP", "MIRROR", "WINDOW", "WALL", "FLOOR", "ROOF", "STAIR",
];

export const WORD_SET = new Set(WORDS);

/** True when the word is in the dictionary and at least 3 letters long. */
export function isValidWord(word) {
  return word.length >= 3 && WORD_SET.has(word);
}

/**
 * Scan each board row left to right for a contiguous run of tiles that spells a
 * dictionary word of 3 or more letters. Returns the first match found as an
 * array of {col, row} cells, or null when no row spells a word.
 */
export function findRowWord(board, cols, rows) {
  for (let r = 0; r < rows; r++) {
    let run = "";
    let start = 0;
    for (let c = 0; c <= cols; c++) {
      const tile = c < cols ? board[r][c] : null;
      if (tile) {
        if (run.length === 0) start = c;
        run += tile.letter;
      }
      if (!tile || c === cols) {
        if (run.length >= 3) {
          for (let len = Math.min(run.length, 6); len >= 3; len--) {
            for (let i = 0; i + len <= run.length; i++) {
              const sub = run.slice(i, i + len);
              if (WORD_SET.has(sub)) {
                const cells = [];
                for (let k = 0; k < len; k++) cells.push({ col: start + i + k, row: r });
                return { word: sub, cells };
              }
            }
          }
        }
        run = "";
      }
    }
  }
  return null;
}
