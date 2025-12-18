import voidScout from '@assets/generated_images/void_scout_alien_minion.png';
import plasmaDrone from '@assets/generated_images/plasma_drone_alien_minion.png';
import nebulaStalker from '@assets/generated_images/nebula_stalker_alien_minion.png';
import cosmicHorror from '@assets/generated_images/cosmic_horror_alien_minion.png';
import starDevourer from '@assets/generated_images/star_devourer_alien_minion.png';
import woodlandSprite from '@assets/generated_images/woodland_sprite_forest_minion.png';
import mossyTreant from '@assets/generated_images/mossy_treant_forest_minion.png';
import wildBoar from '@assets/generated_images/wild_boar_forest_minion.png';
import ancientOwl from '@assets/generated_images/ancient_owl_forest_minion.png';
import forestGuardian from '@assets/generated_images/forest_guardian_forest_minion.png';
import repairBot from '@assets/generated_images/repair_bot_robot_minion.png';
import combatDrone from '@assets/generated_images/combat_drone_robot_minion.png';
import shredderUnit from '@assets/generated_images/shredder_unit_robot_minion.png';
import tankMech from '@assets/generated_images/tank_mech_robot_minion.png';
import omegaDestroyer from '@assets/generated_images/omega_destroyer_robot_minion.png';

export type Tribe = 'alien' | 'forest' | 'robot';

export interface CardData {
  id: string;
  name: string;
  tribe: Tribe;
  attack: number;
  defense: number;
  cost: number;
  image: string;
}

export interface MinionInstance extends CardData {
  instanceId: string;
  currentDefense: number;
  canAttack: boolean;
  justPlayed: boolean;
}

export interface Player {
  id: number;
  health: number;
  maxHealth: number;
  gold: number;
  maxGold: number;
  hand: CardData[];
  battlefield: MinionInstance[];
}

export interface GameState {
  players: [Player, Player];
  currentPlayerIndex: number;
  turnNumber: number;
  gameOver: boolean;
  winner: number | null;
  selectedMinion: string | null;
  attackTargets: string[];
}

export const CARD_DEFINITIONS: CardData[] = [
  { id: 'void-scout', name: 'Void Scout', tribe: 'alien', attack: 1, defense: 2, cost: 1, image: voidScout },
  { id: 'plasma-drone', name: 'Plasma Drone', tribe: 'alien', attack: 2, defense: 2, cost: 2, image: plasmaDrone },
  { id: 'nebula-stalker', name: 'Nebula Stalker', tribe: 'alien', attack: 3, defense: 3, cost: 3, image: nebulaStalker },
  { id: 'cosmic-horror', name: 'Cosmic Horror', tribe: 'alien', attack: 5, defense: 4, cost: 5, image: cosmicHorror },
  { id: 'star-devourer', name: 'Star Devourer', tribe: 'alien', attack: 7, defense: 6, cost: 7, image: starDevourer },
  { id: 'woodland-sprite', name: 'Woodland Sprite', tribe: 'forest', attack: 1, defense: 1, cost: 1, image: woodlandSprite },
  { id: 'mossy-treant', name: 'Mossy Treant', tribe: 'forest', attack: 1, defense: 3, cost: 2, image: mossyTreant },
  { id: 'wild-boar', name: 'Wild Boar', tribe: 'forest', attack: 4, defense: 2, cost: 3, image: wildBoar },
  { id: 'ancient-owl', name: 'Ancient Owl', tribe: 'forest', attack: 3, defense: 5, cost: 4, image: ancientOwl },
  { id: 'forest-guardian', name: 'Forest Guardian', tribe: 'forest', attack: 5, defense: 7, cost: 6, image: forestGuardian },
  { id: 'repair-bot', name: 'Repair Bot', tribe: 'robot', attack: 0, defense: 3, cost: 1, image: repairBot },
  { id: 'combat-drone', name: 'Combat Drone', tribe: 'robot', attack: 2, defense: 2, cost: 2, image: combatDrone },
  { id: 'shredder-unit', name: 'Shredder Unit', tribe: 'robot', attack: 4, defense: 1, cost: 3, image: shredderUnit },
  { id: 'tank-mech', name: 'Tank Mech', tribe: 'robot', attack: 3, defense: 4, cost: 4, image: tankMech },
  { id: 'omega-destroyer', name: 'Omega Destroyer', tribe: 'robot', attack: 8, defense: 5, cost: 7, image: omegaDestroyer },
];

export const TRIBE_COLORS: Record<Tribe, { bg: string; border: string; accent: string }> = {
  alien: { bg: 'from-purple-900 to-indigo-950', border: 'border-purple-500', accent: 'text-purple-400' },
  forest: { bg: 'from-green-900 to-emerald-950', border: 'border-green-500', accent: 'text-green-400' },
  robot: { bg: 'from-slate-700 to-zinc-900', border: 'border-orange-500', accent: 'text-orange-400' },
};

export const TRIBE_NAMES: Record<Tribe, string> = {
  alien: 'Alien',
  forest: 'Forest',
  robot: 'Robot',
};

// Short descriptions shown on hover
export const TRIBE_STRENGTHS: Record<Tribe, string> = {
  alien: 'Alien: Momentum — can attack immediately on play.',
  forest: 'Forest: Seeds enable end-turn +1/+1 growth.',
  robot: 'Robot: Repairs at end of turn; extra with Repair Bot.',
};
