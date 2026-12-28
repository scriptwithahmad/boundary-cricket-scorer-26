export const MASCOT_BADGES = [
  { id: 'panther-ice', label: 'Ice Panther' },
  { id: 'hawk-blue', label: 'Blue Hawk' },
  { id: 'wolf-grey', label: 'Grey Wolf' },
  { id: 'tiger-orange', label: 'Orange Tiger' },
  { id: 'ram-fire', label: 'Fire Ram' },
  { id: 'wolf-cyan', label: 'Cyan Wolf' },
  { id: 'king-gold', label: 'Golden King' },
  { id: 'lion-crimson', label: 'Crimson Lion' },
  { id: 'lion-navy', label: 'Navy Lion' },
  { id: 'phoenix-fire', label: 'Fire Phoenix' },
  { id: 'eagle-crowned', label: 'Crowned Eagle' },
  { id: 'eagle-shield', label: 'Eagle Shield' },
  { id: 'lion-royal', label: 'Royal Lion' },
  { id: 'lion-white', label: 'White Lion' },
  { id: 'eagle-strike', label: 'Strike Eagle' },
  { id: 'cobra-green', label: 'Green Cobra' },
  { id: 'lion-gold', label: 'Golden Lion' },
  { id: 'tiger-shield', label: 'Tiger Shield' },
  { id: 'lion-ice', label: 'Ice Lion' },
  { id: 'fox-orange', label: 'Orange Fox' },
  { id: 'lion-purple', label: 'Purple Lion' },
  { id: 'elephant-cyan', label: 'Cyan Elephant' },
  { id: 'tiger-red', label: 'Red Tiger' },
  { id: 'tiger-strike', label: 'Strike Tiger' },
  { id: 'dragon-green', label: 'Green Dragon' },
  { id: 'panther-shadow', label: 'Shadow Panther' },
  { id: 'bull-crimson', label: 'Crimson Bull' },
  { id: 'bear-ice', label: 'Ice Bear' },
  { id: 'griffin-golden', label: 'Golden Griffin' },
  { id: 'shark-navy', label: 'Navy Shark' },
  { id: 'badger-fire', label: 'Fire Badger' },
  { id: 'viper-purple', label: 'Purple Viper' },
  { id: 'falcon-teal', label: 'Teal Falcon' },
] as const;

export type MascotBadge = typeof MASCOT_BADGES[number]['id'];
export const TEAM_BADGES = ['initials', ...MASCOT_BADGES.map(badge => badge.id)] as const;
// Saved teams and match snapshots can still contain the previous badge IDs.
export type TeamBadge = typeof TEAM_BADGES[number] | 'bat' | 'ball' | 'wickets' | 'helmet' | 'trophy' | 'bails' | 'lion' | 'wolf';
export const isMascotBadge = (badge?: string): badge is MascotBadge => MASCOT_BADGES.some(entry => entry.id === badge);
