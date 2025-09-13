// Core variables
let mana = 0;
let runes = 0;
let manaPerSecond = 0;
let rank = "Novice";
let manaWritingUnlocked = false;
let spellStudyUnlocked = false;
let learnedSpells = [];
let upgrades = [
  { id: "improvedMeditation", name: "Improved Meditation (+1 Mana/click)", cost: 50, unlocked: false, applied: false, requires: "Spark" },
  { id: "efficientWriting", name: "Efficient Mana Writing (-2 Mana per Rune)", cost: 80, unlocked: false, applied: false, requires: "Ember" },
  { id: "autoMeditate", name: "Auto-Meditation (+1 Mana/sec)", cost: 200, unlocked: false, applied: false, requires: "Arcane Burst" },
];

const spells = [
  { id: "spark", name: "Spark", manaCost: 30, runeCost: 2, rank: "Apprentice", effect: () => { manaPerSecond += 1; }, desc: "+1 Mana/sec" },
  { id: "ember", name: "Ember", manaCost: 100, runeCost: 5, rank: "Adept", effect: () => { manaPerSecond += 5; }, desc: "+5 Mana/sec" },
  { id: "arcaneBurst", name: "Arcane Burst", manaCost: 300, runeCost: 15, rank: "Mage", effect: () => { manaPerSecond += 20; }, desc: "+20 Mana/sec" },
];

// Actions
function meditate() {
  let add = 1;
  if (upgrades[0].applied) add = 2; // Improved meditation
  mana += add;
  render();
  checkUnlocks();
}

function writeRune() {
  let cost = 10;
  if (upgrades[1].applied) cost = 8; // Efficient writing
  if (mana >= cost) {
    mana -= cost;
    runes += 1;
    render();
    checkUnlocks();
  }
}

function studySpell(spellId) {
  const spell = spells.find(s => s.id === spellId);
  if (!spell) return;
  if (mana >= spell.manaCost && runes >= spell.runeCost && !learnedSpells.includes(spellId)) {
    mana -= spell.manaCost;
    runes -= spell.runeCost;
    learnedSpells.push(spellId);
    spell.effect();
    rankUp();
    render();
    checkUnlocks();
  }
}

function buyUpgrade(upgId) {
  const upg = upgrades.find(u => u.id === upgId);
  if (!upg || upg.applied || mana < upg.cost) return;
  mana -= upg.cost;
  upg.applied = true;
  render();
}

function rankUp() {
  const ranks = ["Novice", "Apprentice", "Adept", "Mage", "Archmage"];
  rank = ranks[learnedSpells.length] || "Sorcerer Supreme";
}

// Unlocks
function checkUnlocks() {
  if (mana >= 20) manaWritingUnlocked = true;
  if (runes >= 3) spellStudyUnlocked = true;
}

function tick() {
  mana += manaPerSecond;
  render();
}

function render() {
  document.getElementById("mana").textContent = Math.floor(mana);
  document.getElementById("runes").textContent = runes;
  document.getElementById("rank").textContent = rank;

  // Unlock Mana Writing
  document.getElementById("writeRuneBtn").className = manaWritingUnlocked ? "" : "hidden";
  // Unlock Spell Study
  document.getElementById("spellStudySection").className = spellStudyUnlocked ? "" : "hidden";

  // Spells
  let spellsHTML = "";
  spells.forEach(spell => {
    let learned = learnedSpells.includes(spell.id);
    spellsHTML += `
      <div class="spell">
        <b>${spell.name}</b> (${spell.rank}) ${learned ? "<span style='color:#7f7'>[Learned]</span>" : ""}
        <br>${spell.desc}
        <br>Cost: ${spell.manaCost} Mana, ${spell.runeCost} Runes
        <br>
        <button onclick="studySpell('${spell.id}')" ${learned || mana < spell.manaCost || runes < spell.runeCost ? "disabled" : ""}>
          ${learned ? "Learned" : "Study"}
        </button>
      </div>
    `;
  });
  document.getElementById("spells").innerHTML = spellsHTML;

  // Unlock upgrades after first spell
  document.getElementById("upgradesSection").className = learnedSpells.length ? "" : "hidden";
  let upgradesHTML = "";
  upgrades.forEach(upg => {
    let reqLearned = learnedSpells.includes(upg.requires.toLowerCase().replace(" ", ""));
    upgradesHTML += `
      <div class="upgrade">
        <b>${upg.name}</b> <br>
        Cost: ${upg.cost} Mana
        <br>
        <button onclick="buyUpgrade('${upg.id}')" ${!reqLearned || upg.applied || mana < upg.cost ? "disabled" : ""}>
          ${upg.applied ? "Applied" : (reqLearned ? "Buy" : "Locked")}
        </button>
      </div>
    `;
  });
  document.getElementById("upgrades").innerHTML = upgradesHTML;
}

// Passive tick
setInterval(tick, 1000);
render();