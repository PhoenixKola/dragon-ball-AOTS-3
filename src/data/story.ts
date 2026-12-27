import type { HeroId } from '../types';
import type { Mood, Step } from '../types/script';

export interface Beat {
  id: string;
  kind: 'battle' | 'event';
  chapter: number;
  /** journal line shown while this beat is current */
  objective: string;
  /** map where the trigger lives */
  map: string;
  /** short spoken hint to the player, shown in the map prompt */
  where: string;
  pre: Step[];
  post: Step[];
  /** extra condition (flags/items) required before the trigger fires */
  gate?: string;
  gateText?: string;
}

const say = (who: string, text: string, mood?: Mood): Step => ({ t: 'say', who, text, mood });
const card = (text: string, sub?: string): Step => ({ t: 'card', text, sub });
const set = (flag: string): Step => ({ t: 'set', flag });
const scene = (id: string): Step => ({ t: 'cutscene', id });
const join = (hero: HeroId, inFor?: HeroId): Step => ({ t: 'join', hero, inFor });
const leave = (hero: HeroId): Step => ({ t: 'leave', hero });
const toCapsuleCorp: Step = { t: 'warp', map: 'capsule_corp', x: 20, y: 17, facing: 'down' };
const autosave: Step = { t: 'autosave' };

export const BEATS: Beat[] = [
  /* ============================================================ PROLOGUE */
  {
    id: 'P01', kind: 'battle', chapter: 0, map: 'landing_future', where: 'Confront the troopers on the plateau.',
    objective: 'Clear Frieza\'s landing party off the plateau.',
    pre: [say('trunks', 'Frieza sent his soldiers out to kill whoever they find. That stops here.')],
    post: [
      say('trunks', 'Those were only the scouts. Frieza and his father will be east of here, with the ship.'),
      set('p01_cleared'),
    ],
  },
  {
    id: 'P02', kind: 'battle', chapter: 0, map: 'landing_future', where: 'Walk east to Frieza\'s ship.',
    objective: 'Defeat Mecha Frieza and King Cold at their ship.',
    pre: [set('trunks_ssj_unlocked'), scene('trunks_arrival')],
    post: [
      scene('tyrants_fall'),
      scene('goku_arrives'),
      { t: 'give', item: 'medicine_vial', n: 1 },
      set('warning_delivered'),
      set('goku_ssj_unlocked'),
      join('goku'),
      leave('trunks'),
      scene('three_year_promise'),
      join('gohan'),
      join('piccolo'),
      join('krillin'),
      join('tien'),
      card('THREE YEARS LATER', 'The twelfth of May, Age 767'),
      toCapsuleCorp,
      autosave,
    ],
  },
  /* ============================================================ CHAPTER 1 */
  {
    id: 'A01', kind: 'battle', chapter: 1, map: 'south_city', where: 'Find the probes near the plaza.',
    objective: 'Investigate the strange probes watching South City.',
    pre: [
      say('bulma', '(over the radio) It\'s the twelfth of May and South City is right where he said. Something is flying over the plaza. Do you see it?'),
      say('piccolo', 'I see it. I cannot sense it. Whatever is up there has no life in it at all.'),
    ],
    post: [
      say('krillin', 'That wasn\'t an attack. They were taking pictures of us. Somebody out there wants to know how strong we got.'),
      say('piccolo', 'Then somebody is close enough to receive the pictures. The signal goes east, past the city limits.'),
    ],
  },
  {
    id: 'A02', kind: 'battle', chapter: 1, map: 'rocky_outskirts', where: 'The wreckage points east.',
    objective: 'Follow the probe signal into the Rocky Outskirts.',
    pre: [
      say('krillin', 'More of them, and these ones have hands. Why would a drone need hands?'),
      say('gohan', 'Look at the grass around them. It\'s all grey. I think they drink energy!'),
    ],
    post: [
      say('krillin', 'So they soak up ki blasts through their palms. Good to know. Punching it is. An Anti-Drain Charm wouldn\'t hurt either.'),
      say('gohan', 'There are two people on the old highway. I can see them, but... I can\'t sense them. It\'s as if nobody is there.'),
      say('piccolo', 'No ki at all. That is how you know an Android. They have come.'),
    ],
  },
  {
    id: 'A03', kind: 'battle', chapter: 1, map: 'rocky_outskirts', where: 'A pale figure is waiting on the old highway.',
    objective: 'Goku faces Android 19.',
    pre: [
      say('gero', 'Son Goku. You destroyed the Red Ribbon Army when you were a child. I have spent every day since then thinking about you.'),
      say('goku', 'You\'re from the Red Ribbon Army? Wow. I barely remember that.'),
      say('gero', 'You barely... Nineteen. Take everything he has.', 'whisper'),
      say('goku', 'Everybody stay back. I\'ve been looking forward to this one for three years.'),
    ],
    post: [
      scene('goku_virus'),
      { t: 'take', item: 'medicine_vial', n: 1 },
      set('goku_sick'),
      set('android19_sighted'),
      leave('goku'),
      say('gohan', 'He\'ll be all right. The medicine works. Trunks promised. ...So we just have to still be here when he wakes up.'),
    ],
  },
  {
    id: 'A04', kind: 'battle', chapter: 1, map: 'rocky_outskirts', where: 'Vegeta is standing on the highway.',
    objective: 'Vegeta faces Android 19.',
    pre: [scene('vegeta_ssj_reveal')],
    post: [
      say('a19', '(sparks and smoke) Error. Error. Doctor... is this... fear?'),
      say('vegeta', 'So it could learn after all. Where is the old one? He was standing right there.'),
      say('krillin', 'He ran for the northern mountains! I knew I\'d seen that face! That isn\'t just some Android, that\'s Dr. Gero himself!'),
      say('vegeta', 'Then his laboratory is up there. I am going. You may follow, if you can keep quiet about it.'),
      set('vegeta_ssj_unlocked'),
      join('vegeta'),
      autosave,
    ],
  },
  /* ============================================================ CHAPTER 2 */
  {
    id: 'A05', kind: 'battle', chapter: 2, map: 'mountain_lab', where: 'The old man is cornered at the gate.',
    objective: 'Catch Dr. Gero before he reaches his laboratory.',
    pre: [
      say('gero', 'You followed me home. How thorough. I studied you for years, Vegeta, and I never once found you interesting.'),
      say('vegeta', 'Look more closely.'),
    ],
    post: [
      say('gero', 'You think you have cornered me? You have only decided which of my children I wake first!'),
      say('vegeta', 'He has sealed himself in. There must be a release out here somewhere. A lever, a switch. Look along the cliff.'),
      set('gero_fled'),
      scene('trunks_returns'),
      join('trunks', 'piccolo'),
    ],
  },
  {
    id: 'A06', kind: 'battle', chapter: 2, map: 'lab_inner', where: 'Sentinels guard the inner corridor.',
    gate: 'flag:lab_door_open', gateText: 'The lab door is sealed. Look for the lever outside.',
    objective: 'Fight through the laboratory\'s security sentinels.',
    pre: [say('trunks', 'Their shields drop for a moment after they fire. Wait for the weak point, then hit it with everything.')],
    post: [
      say('vegeta', 'Toys. He is buying time with toys.'),
      say('trunks', 'Time is all he needs. The pod chamber is straight ahead. Hurry!'),
      set('lab_security_down'),
    ],
  },
  {
    id: 'A07', kind: 'battle', chapter: 2, map: 'lab_inner', where: 'The pod chamber at the end of the lab.',
    objective: 'Android 17 awakens. Survive him.',
    pre: [scene('androids_awakened'), say('a17', 'You look like the leader. No? That\'s fine. I\'ll just hit everyone.')],
    post: [
      say('trunks', 'He isn\'t even breathing hard. They\'re stronger than mine. They\'re so much stronger than the ones I know...'),
      say('a17', 'Your turn, Eighteen. Try not to break them. I might want another go.'),
      set('androids_awakened'),
    ],
  },
  {
    id: 'A08', kind: 'battle', chapter: 2, map: 'lab_inner', where: 'Android 18 is waiting for her turn.',
    objective: 'Survive Android 18.',
    pre: [
      say('vegeta', 'Out of the way, boy. I do not lose to machines.'),
      say('a18', 'Then this will be a day of firsts for you.'),
    ],
    post: [
      scene('androids_depart'),
      set('android18_seen'),
      toCapsuleCorp,
      say('bulma', 'You\'re alive! All of you! Krillin, are those Gero\'s blueprints? Give me those. If he built an on-switch, he built an off-switch.'),
      say('bulma', 'But first, look at this. A farmer near Ginger Town sent me a photograph of an old machine in his field. It\'s my time machine. It\'s covered in moss.'),
      say('trunks', 'That\'s impossible. Mine is right here, in this capsule. There is only one.'),
      say('bulma', 'Then somebody else came back too. And as of this morning, nobody in Ginger Town is answering the phone.'),
      autosave,
    ],
  },
  /* ============================================================ CHAPTER 3 */
  {
    id: 'C01', kind: 'battle', chapter: 3, map: 'gingertown', where: 'Find out what happened to the people.',
    objective: 'Investigate the empty streets of Ginger Town.',
    pre: [
      say('krillin', 'The radio\'s still playing. There\'s soup on that stove. Where is everybody?'),
      say('piccolo', 'Look at the clothes. They are not scattered. They are lying where someone was standing.'),
    ],
    post: [
      say('tien', 'I found the time machine. There\'s a hole melted through the canopy, and it was melted from the inside.'),
      say('gohan', 'This was next to it. It\'s a shell, like a cicada leaves behind. Only it\'s bigger than Dad.'),
      say('piccolo', 'For a moment I felt it watching us. I felt Goku. And Vegeta, and Frieza, and myself. All in one place.'),
      say('piccolo', 'I know someone who sees everything on this Earth. It is time I stopped avoiding him.'),
      set('cell_imperfect_seen'),
    ],
  },
  {
    id: 'E_KAMI', kind: 'event', chapter: 3, map: 'lookout', where: 'Speak with Kami at the Lookout.',
    objective: 'Seek Kami at the Lookout.',
    pre: [scene('kami_merge')],
    post: [
      set('piccolo_kami_merged'),
      say('attendant', 'The guardian is gone, so the Dragon Balls are only stones now. But King Kai has called out to New Namek. Someone will come.'),
      say('piccolo-kami', 'Good. Then I am going back to Ginger Town. I know what it feels like now. It cannot hide from me twice.'),
      autosave,
    ],
  },
  {
    id: 'C02', kind: 'battle', chapter: 3, map: 'gingertown', where: 'The creature is hunting again.',
    objective: 'Confront the creature in Ginger Town.',
    pre: [
      say('cell1', 'Hello, Piccolo. You are different. There is so much more of you now.'),
      say('piccolo-kami', 'You know my name. By the time we are finished, I will know yours.'),
    ],
    post: [
      scene('cell_origin'),
      set('cell_named'),
    ],
  },
  {
    id: 'C03', kind: 'battle', chapter: 3, map: 'gingertown', where: 'The evacuation road at the town\'s east end.',
    objective: 'Protect the evacuees on the road out of town.',
    pre: [
      say('civilian', 'Please, this road is the only way out! There are children on that shuttle!'),
      say('tien', 'He left his leftovers behind to slow us down. Get everyone behind me.'),
    ],
    post: [
      say('civilian', 'We\'re through! We\'re really through! Thank you. All of you.'),
      say('krillin', 'That was the last town he\'s going to do this to. I mean it.'),
      say('tien', 'He\'s heading for the coast. A stolen van was seen on the island highway with two teenagers and a giant in it.'),
      set('gingertown_evacuated'),
      autosave,
    ],
  },
  /* ============================================================ CHAPTER 4 */
  {
    id: 'H01', kind: 'battle', chapter: 4, map: 'android_island', where: 'Along the shore.',
    objective: 'Piccolo confronts Android 17.',
    pre: [
      say('piccolo-kami', 'You are being hunted, Seventeen. It eats people, and it needs you to be complete. Hide, or I will have to destroy you myself.'),
      say('a17', 'Those are both terrible offers. You do seem stronger than last time, though. Show me.'),
    ],
    post: [
      say('a17', 'Not bad, green man. We could do this all day.'),
      say('piccolo-kami', 'We have already done it for too long. We were loud. It heard us.'),
      say('a17', 'What heard... Hey. What IS that thing?'),
      set('piccolo_vs_17'),
    ],
  },
  {
    id: 'H02', kind: 'battle', chapter: 4, map: 'android_island', where: 'On the shore, Android 16 steps between them.',
    objective: 'Android 16 faces Cell.',
    pre: [
      say('a18', 'Sixteen, you\'ve been staring at pigeons for two days. Now you want to fight?'),
      say('a16', 'I have been deciding what I am for. I think it is this. Please stand behind me.'),
    ],
    post: [
      say('a16', 'He is buried deep, but he is not dead. I cannot sense him. Eighteen, Seventeen, we must leave now.'),
      set('android16_met'),
    ],
  },
  {
    id: 'H03', kind: 'battle', chapter: 4, map: 'android_island', where: 'At the bridge, Cell closes in on the Androids.',
    objective: 'Buy Android 18 time to escape.',
    pre: [
      scene('cell_absorbs_17'),
      say('tien', 'I can\'t beat him. But I can keep him in a hole for as long as my body holds out. Go!'),
    ],
    post: [
      set('cell_absorbed_17'),
      say('tien', '...Did she... get away?', 'whisper'),
      say('cell2', 'You spent your life to buy one woman two minutes. I will never understand your kind.'),
      scene('goku_awakens'),
      toCapsuleCorp,
      say('goku', 'There\'s a room at the Lookout where a whole year goes by in a single day. It only holds two at a time.'),
      say('goku', 'Vegeta, you and Trunks go first. Gohan and I will take the next turn.'),
      say('vegeta', 'A year locked in a room with the boy. Fine. I have been in worse prisons.'),
      autosave,
    ],
  },
  /* ============================================================ CHAPTER 5 */
  {
    id: 'T01', kind: 'battle', chapter: 5, map: 'time_chamber', where: 'Enter the Room of Spirit and Time from the Lookout.',
    objective: 'Train Vegeta and Trunks in the Room of Spirit and Time.',
    pre: [
      say('trunks', 'It just goes on forever. There\'s nothing in here. Father, how do we—'),
      say('vegeta', 'We begin with silence. Then we go beyond Super Saiyan. Speak to me again when you have found something worth saying.'),
    ],
    post: [
      card('ONE YEAR LATER', 'One day has passed on Earth'),
      say('vegeta', 'There is a level above the legend. Kakarot has not seen it yet. I find that very satisfying.'),
      say('trunks', 'I went further than he did. My power is higher than his now, I\'m sure of it. I don\'t know how to tell him.', 'thought'),
      set('vegeta_ascended_unlocked'),
      set('trunks_ultra_unlocked'),
      set('trunks_ssj_unlocked'),
      autosave,
    ],
  },
  {
    id: 'T02', kind: 'battle', chapter: 5, map: 'rocky_outskirts', where: 'Cell is hunting for 18.',
    objective: 'Vegeta faces Semi-Perfect Cell.',
    pre: [
      say('cell2', 'Vegeta. Move along. I am looking for a young woman, and you are not even an appetiser.'),
      say('vegeta', 'You said something like that to the last version of me. This one is called Super Vegeta.'),
    ],
    post: [
      scene('vegeta_bargain'),
      set('vegeta_vs_semi'),
    ],
  },
  {
    id: 'T03', kind: 'battle', chapter: 5, map: 'rocky_outskirts', where: 'On the canyon road, Krillin has found 18 first.',
    objective: 'Reach 18 before Cell does.',
    pre: [scene('krillin_choice'), scene('cell_absorbs_18')],
    post: [
      say('vegeta', 'My best... He caught it in one hand. He was smiling.', 'whisper'),
      say('trunks', 'Krillin, take my father and fly. Don\'t look back.'),
      say('krillin', 'What about you?'),
      say('trunks', 'There is something I didn\'t want him to see. Now it doesn\'t matter.'),
      set('cell_perfect'),
    ],
  },
  {
    id: 'T04', kind: 'battle', chapter: 5, map: 'rocky_outskirts', where: 'Trunks takes his turn against Cell.',
    objective: 'Trunks turns his hidden power on Perfect Cell.',
    pre: [
      say('trunks', 'I have been hiding this from my father because I am stronger than he is. I don\'t have to hide it from you.'),
      say('cell', 'A secret! How wonderful. Show me.'),
    ],
    post: [
      scene('games_announced'),
      set('cell_games_announced'),
      toCapsuleCorp,
      say('goku', 'Ten days, huh? That\'s plenty. Gohan, get your things. It\'s our turn in the chamber.'),
      say('bulma', 'And somebody carry Sixteen to my workshop. He\'s half scrap, but he\'s still asking about the birds.'),
      autosave,
    ],
  },
  /* ============================================================ CHAPTER 6 */
  {
    id: 'R01', kind: 'battle', chapter: 6, map: 'time_chamber', where: 'Goku and Gohan train.',
    objective: 'Train with Goku in the Room of Spirit and Time.',
    pre: [
      say('goku', 'Everybody tried to get past Super Saiyan by getting bigger. I think they went the wrong way. I want us to get comfortable.'),
      say('gohan', 'Comfortable? Being a Super Saiyan makes me want to break things.'),
      say('goku', 'Me too! So we\'ll eat like this. Sleep like this. Do your homework like this. Until it\'s just how we are.'),
    ],
    post: [
      card('ONE YEAR LATER', 'Nine days until the Cell Games'),
      say('goku', 'You did it again, you know. You fell asleep glowing.'),
      say('gohan', 'Did I? I didn\'t notice.'),
      say('goku', 'He\'s already passed me. He doesn\'t even know it. I could hardly sleep, I was so excited.', 'thought'),
      set('goku_recovered'),
      set('gohan_ssj_unlocked'),
      set('goku_ssj_unlocked'),
      join('goku'),
      autosave,
    ],
  },
  {
    id: 'R02', kind: 'battle', chapter: 6, map: 'capsule_corp', where: 'Bulma\'s teamwork exam.',
    objective: 'Pass Bulma\'s teamwork exam.',
    pre: [
      say('bulma', 'I have watched you all lose to Cell one at a time. Has it occurred to a single one of you to try helping each other?'),
      say('vegeta', 'No.'),
      say('bulma', 'I thought so. Meet my robots.'),
    ],
    post: [
      say('bulma', 'Now that is what I call a passing grade! Oh, and Sixteen is up and walking. You\'ll never guess what Gero hid in his chest.'),
      say('bulma', 'A bomb. A big one. I took it out. Nobody should have to carry a thing like that around.'),
      say('a16', 'Thank you. I feel lighter. I will come to the Games with you. I would like to see it end.'),
      scene('quiet_evening'),
      card('THE LAST NIGHT', 'The Cell Games begin tomorrow'),
      set('teamwork_exam_done'),
      autosave,
    ],
  },
  /* ============================================================ CHAPTER 7 */
  {
    id: 'G01', kind: 'battle', chapter: 7, map: 'cell_games_arena', where: 'Step into the ring to start the Cell Games.',
    objective: 'Goku fights Perfect Cell in the ring.',
    pre: [scene('champion_first')],
    post: [
      scene('goku_yields'),
      set('games_started'),
    ],
  },
  {
    id: 'G02', kind: 'battle', chapter: 7, map: 'cell_games_arena', where: 'Gohan steps into the ring.',
    objective: 'Gohan faces Cell.',
    pre: [
      say('cell', 'So you are Goku\'s surprise. You are shaking.'),
      say('gohan', 'I don\'t like fighting. I never have. But I\'m not going to let you hurt them.'),
    ],
    post: [scene('sixteen_stands')],
  },
  {
    id: 'G03', kind: 'battle', chapter: 7, map: 'cell_games_arena', where: 'The Cell Juniors swarm the fighters.',
    objective: 'Survive the Cell Juniors.',
    pre: [
      say('vegeta', 'They have his face. They have his strength. And they are LAUGHING.'),
      say('piccolo-kami', 'Stay close together! If one of us falls, they will all pile on!'),
    ],
    post: [
      scene('gohan_ssj2_awakening'),
      set('android16_destroyed'),
      set('gohan_ssj2_unlocked'),
      autosave,
    ],
  },
  {
    id: 'G04', kind: 'battle', chapter: 7, map: 'cell_games_arena', where: 'Gohan against the Cell Juniors.',
    objective: 'Gohan clears the Cell Juniors.',
    pre: [say('gohan-ssj2', 'Step away from my friends.', 'whisper')],
    post: [
      say('krillin', 'He just... he walked through them. That\'s Gohan? That\'s the kid who used to hide in his hat?'),
      say('gohan-ssj2', 'You\'re next.'),
    ],
  },
  {
    id: 'G05', kind: 'battle', chapter: 7, map: 'cell_games_arena', where: 'Gohan and Cell face each other.',
    objective: 'Gohan against Perfect Cell.',
    pre: [scene('gohan_toys')],
    post: [scene('goku_sacrifice'), set('goku_sacrifice'), leave('goku'), autosave],
  },
  {
    id: 'G06', kind: 'battle', chapter: 7, map: 'cell_games_arena', where: 'Something is moving in the smoke.',
    objective: 'Find out what is moving in the smoke.',
    pre: [scene('cell_returns')],
    post: [scene('goku_voice'), set('cell_super_perfect')],
  },
  {
    id: 'G07', kind: 'battle', chapter: 7, map: 'cell_games_arena', where: 'The final beam.',
    objective: 'Finish Cell with the Father-Son Kamehameha.',
    pre: [say('gohan-wounded', 'Everyone I love is standing behind me. So you don\'t get to pass.')],
    post: [
      scene('father_son_finale'),
      set('cell_final_defeated'),
      card('EPILOGUE', 'A Tomorrow Worth Protecting'),
      scene('dragon_wish'),
      toCapsuleCorp,
      scene('trunks_departure'),
      leave('trunks'),
      scene('future_epilogue'),
      scene('last_morning'),
      set('credits_seen'),
      set('postgame_unlocked'),
      autosave,
      { t: 'credits' },
    ],
  },
];

export const BEAT_INDEX: Record<string, number> = Object.fromEntries(BEATS.map((b, i) => [b.id, i]));
export const BATTLE_BEATS = BEATS.filter((b) => b.kind === 'battle');
