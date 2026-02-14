// ===== GAME STATE =====
let gameState = {
  coins: 0,
  currentLevel: 1,
  levelsCompleted: 0,
  levelStars: {},       // { levelNum: stars(1-3) }
  inventory: {          // power-up counts
    peek: 0,
    hint: 0,
    freeze: 0,
    extra: 0
  },
  luckyCharmActive: false
};

// ===== LEVEL CONFIG =====
const LEVELS = [
  { level: 1,  pairs: 2,  cols: 2, time: 30,  baseReward: 20  },
  { level: 2,  pairs: 3,  cols: 3, time: 40,  baseReward: 30  },
  { level: 3,  pairs: 4,  cols: 4, time: 45,  baseReward: 45  },
  { level: 4,  pairs: 6,  cols: 4, time: 55,  baseReward: 60  },
  { level: 5,  pairs: 8,  cols: 4, time: 65,  baseReward: 80  },
  { level: 6,  pairs: 10, cols: 5, time: 75,  baseReward: 100 },
  { level: 7,  pairs: 12, cols: 6, time: 80,  baseReward: 130 },
  { level: 8,  pairs: 15, cols: 6, time: 90,  baseReward: 160 },
  { level: 9,  pairs: 18, cols: 6, time: 100, baseReward: 200 },
  { level: 10, pairs: 21, cols: 7, time: 110, baseReward: 300 }
];

// ===== CARD EMOJI SETS =====
const CARD_EMOJIS = [
  '\u{1F436}', '\u{1F431}', '\u{1F43B}', '\u{1F428}', '\u{1F981}',
  '\u{1F98A}', '\u{1F427}', '\u{1F99C}', '\u{1F422}', '\u{1F41D}',
  '\u{1F433}', '\u{1F98B}', '\u{1F984}', '\u{1F9A9}', '\u{1F40A}',
  '\u{1F419}', '\u{1F99A}', '\u{1F426}', '\u{1F43A}', '\u{1F438}',
  '\u{1F98E}'
];

// ===== SHOP ITEMS =====
const SHOP_ITEMS = [
  {
    id: 'peek',
    name: 'Peek Power',
    icon: '\u{1F441}',
    desc: 'Reveal all cards for 2 seconds',
    cost: 80,
    type: 'powerup'
  },
  {
    id: 'hint',
    name: 'Match Hint',
    icon: '\u{1F4A1}',
    desc: 'Highlights one matching pair',
    cost: 60,
    type: 'powerup'
  },
  {
    id: 'freeze',
    name: 'Freeze Time',
    icon: '\u{2744}\u{FE0F}',
    desc: 'Pauses the timer for 10 seconds',
    cost: 100,
    type: 'powerup'
  },
  {
    id: 'extra',
    name: 'Extra Time',
    icon: '\u{23F0}',
    desc: 'Adds 15 seconds to the clock',
    cost: 50,
    type: 'powerup'
  },
  {
    id: 'lucky',
    name: 'Lucky Charm',
    icon: '\u{1F340}',
    desc: '2x coins on your next level win',
    cost: 120,
    type: 'charm'
  },
  {
    id: 'theme_space',
    name: 'Space Theme',
    icon: '\u{1F680}',
    desc: 'Unlock space-themed card images',
    cost: 250,
    type: 'theme',
    emojis: [
      '\u{1F680}', '\u{1F6F8}', '\u{2B50}', '\u{1F319}', '\u{2604}\u{FE0F}',
      '\u{1FA90}', '\u{1F30D}', '\u{1F30C}', '\u{1F31E}', '\u{1F6F0}\u{FE0F}',
      '\u{1F52D}', '\u{1F30B}', '\u{1F311}', '\u{1F315}', '\u{1F30E}',
      '\u{1F30F}', '\u{2734}\u{FE0F}', '\u{1F31F}', '\u{1F4AB}', '\u{1F31A}',
      '\u{1F31D}'
    ]
  },
  {
    id: 'theme_food',
    name: 'Food Theme',
    icon: '\u{1F355}',
    desc: 'Unlock food-themed card images',
    cost: 250,
    type: 'theme',
    emojis: [
      '\u{1F355}', '\u{1F354}', '\u{1F363}', '\u{1F370}', '\u{1F36D}',
      '\u{1F352}', '\u{1F34E}', '\u{1F349}', '\u{1F96D}', '\u{1F33D}',
      '\u{1F9C1}', '\u{1F369}', '\u{1F382}', '\u{1F37F}', '\u{1F95E}',
      '\u{1F32E}', '\u{1F35F}', '\u{1F96A}', '\u{1F9CB}', '\u{1F366}',
      '\u{1F95D}'
    ]
  },
  {
    id: 'theme_sports',
    name: 'Sports Theme',
    icon: '\u{26BD}',
    desc: 'Unlock sports-themed card images',
    cost: 250,
    type: 'theme',
    emojis: [
      '\u{26BD}', '\u{1F3C0}', '\u{1F3C8}', '\u{26BE}', '\u{1F3BE}',
      '\u{1F3D0}', '\u{1F3D3}', '\u{1F94A}', '\u{1F3BF}', '\u{1F6F9}',
      '\u{1F3AF}', '\u{1F3B3}', '\u{1F94F}', '\u{1F3CF}', '\u{1F3D1}',
      '\u{1F94C}', '\u{26F3}', '\u{1F93A}', '\u{1F3C7}', '\u{26F7}\u{FE0F}',
      '\u{1F3CA}'
    ]
  }
];

// ===== GAME VARS =====
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let totalPairs = 0;
let moves = 0;
let timer = 0;
let timerInterval = null;
let isProcessing = false;
let isFrozen = false;
let freezeTimeout = null;
let activeThemeEmojis = null;
let ownedThemes = {};
let currentLevelConfig = null;

// ===== SAVE / LOAD =====
function saveGame() {
  const data = {
    coins: gameState.coins,
    levelsCompleted: gameState.levelsCompleted,
    levelStars: gameState.levelStars,
    inventory: gameState.inventory,
    luckyCharmActive: gameState.luckyCharmActive,
    ownedThemes: ownedThemes,
    activeThemeId: activeThemeEmojis ? 'custom' : null
  };
  localStorage.setItem('yovanaMatchQuest', JSON.stringify(data));
}

function loadGame() {
  const saved = localStorage.getItem('yovanaMatchQuest');
  if (saved) {
    const data = JSON.parse(saved);
    gameState.coins = data.coins || 0;
    gameState.levelsCompleted = data.levelsCompleted || 0;
    gameState.levelStars = data.levelStars || {};
    gameState.inventory = data.inventory || { peek: 0, hint: 0, freeze: 0, extra: 0 };
    gameState.luckyCharmActive = data.luckyCharmActive || false;
    ownedThemes = data.ownedThemes || {};
  }
}

// ===== SCREEN NAVIGATION =====
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function showMenu() {
  closeModals();
  clearGame();
  updateCoinDisplays();
  showScreen('menu-screen');
}

function showLevelSelect() {
  closeModals();
  clearGame();
  updateCoinDisplays();
  renderLevelSelect();
  showScreen('level-screen');
}

function showShop() {
  updateCoinDisplays();
  renderShop();
  showScreen('shop-screen');
}

function showHowToPlay() {
  showScreen('how-screen');
}

function closeModals() {
  document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
}

function updateCoinDisplays() {
  document.getElementById('menu-coins').textContent = gameState.coins;
  document.getElementById('level-coins').textContent = gameState.coins;
  document.getElementById('shop-coins').textContent = gameState.coins;
  document.getElementById('game-coins').textContent = gameState.coins;
}

// ===== LEVEL SELECT RENDERING =====
function renderLevelSelect() {
  const grid = document.getElementById('level-grid');
  grid.innerHTML = '';

  for (let i = 1; i <= 10; i++) {
    const btn = document.createElement('button');
    btn.className = 'level-btn';
    const isUnlocked = i <= gameState.levelsCompleted + 1;
    const isCompleted = i <= gameState.levelsCompleted;

    if (isCompleted) {
      btn.classList.add('completed');
      const stars = gameState.levelStars[i] || 0;
      btn.innerHTML = `${i}<span class="level-stars">${'\u{2B50}'.repeat(stars)}${'\u{2606}'.repeat(3 - stars)}</span>`;
    } else if (isUnlocked) {
      btn.classList.add('unlocked');
      btn.textContent = i;
    } else {
      btn.classList.add('locked');
      btn.innerHTML = `<span style="font-size:1rem">\u{1F512}</span>`;
    }

    if (isUnlocked) {
      btn.onclick = () => startLevel(i);
    }

    grid.appendChild(btn);
  }
}

// ===== GAME START =====
function startLevel(levelNum) {
  gameState.currentLevel = levelNum;
  currentLevelConfig = LEVELS[levelNum - 1];
  matchedPairs = 0;
  totalPairs = currentLevelConfig.pairs;
  moves = 0;
  flippedCards = [];
  isProcessing = false;
  isFrozen = false;

  if (freezeTimeout) {
    clearTimeout(freezeTimeout);
    freezeTimeout = null;
  }

  document.getElementById('game-level').textContent = levelNum;
  document.getElementById('game-moves').textContent = '0';
  document.getElementById('game-pairs').textContent = `0/${totalPairs}`;
  updateCoinDisplays();
  updatePowerUpDisplay();

  // Pick emojis for this level
  const emojis = getActiveEmojis();
  const selected = shuffleArray([...emojis]).slice(0, totalPairs);
  const cardData = shuffleArray([...selected, ...selected]);

  // Build grid
  const grid = document.getElementById('card-grid');
  grid.innerHTML = '';

  const cols = currentLevelConfig.cols;
  const rows = Math.ceil((totalPairs * 2) / cols);
  const maxCardSize = Math.min(
    Math.floor((window.innerWidth * 0.92 - (cols - 1) * 8) / cols),
    Math.floor((window.innerHeight * 0.52 - (rows - 1) * 8) / rows),
    90
  );

  grid.style.gridTemplateColumns = `repeat(${cols}, ${maxCardSize}px)`;

  cards = [];
  cardData.forEach((emoji, index) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.emoji = emoji;
    card.dataset.index = index;
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-back"></div>
        <div class="card-front">${emoji}</div>
      </div>
    `;
    card.style.width = maxCardSize + 'px';
    card.style.height = maxCardSize + 'px';

    const frontEl = card.querySelector('.card-front');
    if (maxCardSize < 60) {
      frontEl.style.fontSize = '1.3rem';
    } else if (maxCardSize < 75) {
      frontEl.style.fontSize = '1.6rem';
    }

    card.addEventListener('click', () => flipCard(card));
    grid.appendChild(card);
    cards.push(card);
  });

  // Start timer
  timer = currentLevelConfig.time;
  document.getElementById('game-timer').textContent = timer;
  document.querySelector('.timer-stat').classList.remove('warning');

  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(tick, 1000);

  showScreen('game-screen');

  // Brief preview: show all cards for a moment at higher levels
  if (levelNum >= 3) {
    const previewTime = Math.max(800, 2000 - (levelNum * 100));
    cards.forEach(c => c.classList.add('flipped'));
    isProcessing = true;
    setTimeout(() => {
      cards.forEach(c => {
        if (!c.classList.contains('matched')) c.classList.remove('flipped');
      });
      isProcessing = false;
    }, previewTime);
  }
}

function getActiveEmojis() {
  if (activeThemeEmojis) return activeThemeEmojis;
  return CARD_EMOJIS;
}

// ===== TIMER =====
function tick() {
  if (isFrozen) return;
  timer--;
  document.getElementById('game-timer').textContent = timer;

  if (timer <= 10) {
    document.querySelector('.timer-stat').classList.add('warning');
  }

  if (timer <= 0) {
    clearInterval(timerInterval);
    timerInterval = null;
    gameOver();
  }
}

// ===== CARD FLIP =====
function flipCard(card) {
  if (isProcessing) return;
  if (card.classList.contains('flipped')) return;
  if (card.classList.contains('matched')) return;
  if (flippedCards.length >= 2) return;

  card.classList.add('flipped');
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    moves++;
    document.getElementById('game-moves').textContent = moves;
    checkMatch();
  }
}

function checkMatch() {
  const [card1, card2] = flippedCards;
  isProcessing = true;

  if (card1.dataset.emoji === card2.dataset.emoji) {
    // Match!
    setTimeout(() => {
      card1.classList.add('matched');
      card2.classList.add('matched');
      matchedPairs++;
      document.getElementById('game-pairs').textContent = `${matchedPairs}/${totalPairs}`;
      flippedCards = [];
      isProcessing = false;

      if (matchedPairs === totalPairs) {
        clearInterval(timerInterval);
        timerInterval = null;
        setTimeout(levelComplete, 500);
      }
    }, 300);
  } else {
    // No match
    const flipBackDelay = Math.max(400, 900 - (gameState.currentLevel * 40));
    setTimeout(() => {
      card1.classList.remove('flipped');
      card2.classList.remove('flipped');
      flippedCards = [];
      isProcessing = false;
    }, flipBackDelay);
  }
}

// ===== LEVEL COMPLETE =====
function levelComplete() {
  const levelNum = gameState.currentLevel;
  const config = currentLevelConfig;

  // Calculate rewards
  const perfectMoves = config.pairs;
  const moveRatio = perfectMoves / moves;
  const timeRatio = timer / config.time;

  const baseReward = config.baseReward;
  const moveBonus = Math.floor(baseReward * Math.min(moveRatio, 1) * 0.5);
  const timeBonus = Math.floor(baseReward * timeRatio * 0.3);
  let totalReward = baseReward + moveBonus + timeBonus;

  // Stars
  let stars = 1;
  if (moveRatio >= 0.6 && timeRatio >= 0.3) stars = 2;
  if (moveRatio >= 0.8 && timeRatio >= 0.5) stars = 3;

  // Lucky charm
  let multiplierAmount = 0;
  if (gameState.luckyCharmActive) {
    multiplierAmount = totalReward;
    totalReward *= 2;
    gameState.luckyCharmActive = false;
  }

  // Update state
  gameState.coins += totalReward;
  if (levelNum > gameState.levelsCompleted) {
    gameState.levelsCompleted = levelNum;
  }
  if (!gameState.levelStars[levelNum] || stars > gameState.levelStars[levelNum]) {
    gameState.levelStars[levelNum] = stars;
  }

  saveGame();
  updateCoinDisplays();

  // Show modal
  document.getElementById('modal-title').textContent =
    levelNum === 10 ? 'You Beat The Game!' : 'Level Complete!';
  document.getElementById('modal-stars').textContent = '\u{2B50}'.repeat(stars) + '\u{2606}'.repeat(3 - stars);
  document.getElementById('result-moves').textContent = moves;
  document.getElementById('result-time').textContent = timer + 's';
  document.getElementById('result-base').textContent = baseReward;
  document.getElementById('result-move-bonus').textContent = '+' + moveBonus;
  document.getElementById('result-time-bonus').textContent = '+' + timeBonus;

  const multRow = document.getElementById('result-multiplier-row');
  if (multiplierAmount > 0) {
    multRow.style.display = 'flex';
    document.getElementById('result-multiplier').textContent = '+' + multiplierAmount;
  } else {
    multRow.style.display = 'none';
  }

  document.getElementById('result-total').textContent = totalReward;

  const nextBtn = document.getElementById('btn-next-level');
  if (levelNum >= 10) {
    nextBtn.textContent = 'Play Again';
    nextBtn.onclick = () => { showLevelSelect(); };
  } else {
    nextBtn.textContent = 'Next Level';
    nextBtn.onclick = () => { nextLevel(); };
  }

  document.getElementById('complete-modal').classList.add('active');
}

function nextLevel() {
  closeModals();
  const next = Math.min(gameState.currentLevel + 1, 10);
  startLevel(next);
}

function retryLevel() {
  closeModals();
  startLevel(gameState.currentLevel);
}

// ===== GAME OVER =====
function gameOver() {
  document.getElementById('gameover-modal').classList.add('active');
}

function quitGame() {
  clearGame();
  showLevelSelect();
}

function clearGame() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  if (freezeTimeout) {
    clearTimeout(freezeTimeout);
    freezeTimeout = null;
  }
  isFrozen = false;
}

// ===== POWER-UPS =====
function updatePowerUpDisplay() {
  const inv = gameState.inventory;
  document.getElementById('pu-peek-count').textContent = inv.peek;
  document.getElementById('pu-hint-count').textContent = inv.hint;
  document.getElementById('pu-freeze-count').textContent = inv.freeze;
  document.getElementById('pu-extra-count').textContent = inv.extra;

  ['peek', 'hint', 'freeze', 'extra'].forEach(id => {
    const btn = document.getElementById('pu-' + id);
    btn.classList.toggle('disabled', inv[id] <= 0);
  });
}

function usePowerUp(type) {
  if (gameState.inventory[type] <= 0) return;
  if (isProcessing && type !== 'extra' && type !== 'freeze') return;

  gameState.inventory[type]--;
  saveGame();
  updatePowerUpDisplay();

  switch (type) {
    case 'peek':
      peekPowerUp();
      break;
    case 'hint':
      hintPowerUp();
      break;
    case 'freeze':
      freezePowerUp();
      break;
    case 'extra':
      extraTimePowerUp();
      break;
  }
}

function peekPowerUp() {
  isProcessing = true;
  cards.forEach(c => {
    if (!c.classList.contains('matched')) c.classList.add('flipped');
  });
  setTimeout(() => {
    cards.forEach(c => {
      if (!c.classList.contains('matched')) c.classList.remove('flipped');
    });
    flippedCards = [];
    isProcessing = false;
  }, 2000);
}

function hintPowerUp() {
  const unmatched = cards.filter(c => !c.classList.contains('matched'));
  const emojiMap = {};
  unmatched.forEach(c => {
    const e = c.dataset.emoji;
    if (!emojiMap[e]) emojiMap[e] = [];
    emojiMap[e].push(c);
  });

  const pairs = Object.values(emojiMap).filter(arr => arr.length === 2);
  if (pairs.length === 0) return;

  const pair = pairs[Math.floor(Math.random() * pairs.length)];
  pair.forEach(c => c.classList.add('hint-glow'));

  setTimeout(() => {
    pair.forEach(c => c.classList.remove('hint-glow'));
  }, 2500);
}

function freezePowerUp() {
  isFrozen = true;
  document.querySelector('.timer-stat').style.background = 'rgba(0,200,255,0.2)';

  if (freezeTimeout) clearTimeout(freezeTimeout);
  freezeTimeout = setTimeout(() => {
    isFrozen = false;
    document.querySelector('.timer-stat').style.background = '';
    freezeTimeout = null;
  }, 10000);
}

function extraTimePowerUp() {
  timer += 15;
  document.getElementById('game-timer').textContent = timer;
  if (timer > 10) {
    document.querySelector('.timer-stat').classList.remove('warning');
  }
}

// ===== SHOP =====
function renderShop() {
  const grid = document.getElementById('shop-grid');
  grid.innerHTML = '';

  SHOP_ITEMS.forEach(item => {
    const div = document.createElement('div');
    div.className = 'shop-item';

    const isTheme = item.type === 'theme';
    const owned = isTheme ? ownedThemes[item.id] : false;
    const canAfford = gameState.coins >= item.cost;
    const isCharm = item.type === 'charm';
    const charmActive = gameState.luckyCharmActive;

    let ownedText = '';
    if (item.type === 'powerup') {
      ownedText = `Owned: ${gameState.inventory[item.id] || 0}`;
    } else if (isTheme && owned) {
      ownedText = 'Owned \u{2705}';
    } else if (isCharm && charmActive) {
      ownedText = 'Active \u{2705}';
    }

    const buyDisabled = (isTheme && owned) || (isCharm && charmActive) || !canAfford;
    const btnText = isTheme && owned
      ? 'Owned'
      : isCharm && charmActive
        ? 'Active'
        : `\u{1FA99} ${item.cost}`;

    div.innerHTML = `
      <div class="shop-item-icon">${item.icon}</div>
      <div class="shop-item-name">${item.name}</div>
      <div class="shop-item-desc">${item.desc}</div>
      <div class="shop-item-owned">${ownedText}</div>
      <button class="shop-buy-btn" ${buyDisabled ? 'disabled' : ''}
        onclick="buyItem('${item.id}')">${btnText}</button>
    `;

    grid.appendChild(div);
  });
}

function buyItem(itemId) {
  const item = SHOP_ITEMS.find(i => i.id === itemId);
  if (!item || gameState.coins < item.cost) return;

  if (item.type === 'theme' && ownedThemes[item.id]) return;
  if (item.type === 'charm' && gameState.luckyCharmActive) return;

  gameState.coins -= item.cost;

  if (item.type === 'powerup') {
    gameState.inventory[item.id]++;
  } else if (item.type === 'theme') {
    ownedThemes[item.id] = true;
    activeThemeEmojis = item.emojis;
  } else if (item.type === 'charm') {
    gameState.luckyCharmActive = true;
  }

  saveGame();
  updateCoinDisplays();
  renderShop();
}

// ===== UTILITIES =====
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ===== INIT =====
loadGame();
updateCoinDisplays();
