import type { MapDef } from '../../types/script';
import { MB, chest, cond, exit, foe, npc, point, say } from './builder';

/* ========================================================================== android_island */
function island(): MapDef {
  const m = new MB('android_island', 'Island Highway', 46, 28, '.', 'coast');
  m.border('#', 1);
  m.speckle(',', '.', 6);
  m.fill(1, 1, 44, 5, '~').fill(1, 22, 44, 5, '~').fill(20, 6, 8, 16, '~').fill(1, 6, 18, 2, ',').fill(1, 20, 18, 2, ',');
  // road + bridge
  m.hpath(13, 1, 44, 3, '=');
  m.fill(20, 12, 8, 5, '=');
  m.fill(32, 8, 10, 4, '#').fill(32, 17, 10, 4, '#');
  m.prop('rock', 8, 9, 1, 1).prop('rock', 12, 18).prop('boulder', 14, 9, 2, 1).prop('boulder', 36, 8, 2, 1).prop('tree', 5, 8).prop('tree', 6, 19).row('tree', 30, 9, 2, 3).prop('pavilion', 36, 13, 4, 3, false);
  m.e(
    exit('ai_to_gt', 0, 12, 2, 5, { map: 'gingertown', x: 42, y: 16, facing: 'left' }),
    point('save', 'save_ai', 4, 16, { label: 'Save Terminal' }),
    point('heal', 'heal_ai', 8, 16, { label: 'Field Camp' }),
    point('travel', 'travel_ai', 8, 16, { label: 'Capsule Flyer' }),
    foe('foe_h01', 'Android 17', 'android-17', 14, 14, { story: 'H01', aggro: 80 }),
    npc('npc_h02', 'Android 16', 'android-16', 16, 14, [say('a16', 'There is a crab on the third rock. Please be careful where you step.')], { story: 'H02', when: 'beat==H02', facing: 'right' }),
    foe('foe_h03', 'Cell', 'cell-imperfect', 26, 14, { story: 'H03', aggro: 90 }),
    npc('q_relay_tech', 'Radio Technician', 'researcher', 10, 14, [
      cond('quest:island_signal=none', [
        cond('done:H01', [
          say('researcher', 'Somebody planted three signal relays along this shore, and they\'re all listening for footsteps. That thing is using them to hunt. Can you switch them off?'),
          { t: 'quest', id: 'island_signal', op: 'start' },
        ], [say('researcher', 'Do you hear that hum? Something is broadcasting from the rocks.')]),
      ], [
        cond('quest:island_signal=active', [
          cond('flag:relay_a && flag:relay_b && flag:relay_c', [
            say('researcher', 'All three have gone quiet. Now it has to look for people the hard way. Here, take this.'),
            { t: 'quest', id: 'island_signal', op: 'progress', key: 'report' },
            { t: 'quest', id: 'island_signal', op: 'complete' },
          ], [say('researcher', 'Three relays: two on the west shore, one past the bridge.')]),
        ], [say('researcher', 'The island is quiet. Thanks.')]),
      ]),
    ], { facing: 'right' }),
    point('terminal', 'relay_a', 8, 8, { label: 'Tracker Relay', when: 'quest:island_signal=active && !flag:relay_a', script: [say('narrator', 'You pull the cable out of the relay. Its light dies.'), { t: 'set', flag: 'relay_a' }, { t: 'quest', id: 'island_signal', op: 'progress', key: 'relays' }] }),
    point('terminal', 'relay_b', 12, 19, { label: 'Tracker Relay', when: 'quest:island_signal=active && !flag:relay_b', script: [say('narrator', 'The relay sputters and goes dark.'), { t: 'set', flag: 'relay_b' }, { t: 'quest', id: 'island_signal', op: 'progress', key: 'relays' }] }),
    point('terminal', 'relay_c', 38, 12, { label: 'Tracker Relay', when: 'quest:island_signal=active && !flag:relay_c', script: [say('narrator', 'You smash the final relay\'s antenna.'), { t: 'set', flag: 'relay_c' }, { t: 'quest', id: 'island_signal', op: 'progress', key: 'relays' }] }),
    chest('ch_ai1', 40, 15, { item: 'ki_capsule_large', n: 1 }),
    chest('ch_ai2', 3, 7, { zeni: 300 }),
  );
  return m.build({ spawn: { x: 3, y: 14 }, music: 'island', encounters: 'android_island', encounterRate: 0.017 });
}

/* ========================================================================== lookout */
function lookout(): MapDef {
  const m = new MB('lookout', 'Kami\'s Lookout', 32, 24, '~', 'sky');
  m.fill(4, 3, 24, 18, '.').fill(2, 6, 28, 12, '.').fill(14, 3, 4, 2, '=').fill(8, 6, 16, 14, ',').fill(15, 5, 2, 15, '=').fill(8, 12, 16, 2, '=');
  m.prop('palace', 11, 0, 10, 3, true).row('pillar', 8, 8, 2, 16).row('plant', 5, 8, 3, 4).prop('plant', 26, 14);
  m.e(
    exit('lk_to_chamber', 14, 3, 4, 2, { map: 'time_chamber', x: 17, y: 18, facing: 'up' }, { requires: 'beat>=T01', lockedText: 'The door to the Room of Spirit and Time is shut. Nobody has a reason to open it yet.' }),
    point('save', 'save_lk', 8, 15, { label: 'Save Terminal' }),
    point('heal', 'heal_lk', 24, 15, { label: 'Spring of Rest' }),
    point('travel', 'travel_lk', 16, 18, { label: 'Capsule Flyer' }),
    npc('npc_kami', 'Kami', 'kami', 16, 9, [say('kami', 'Piccolo. I have been expecting you.')], { story: 'E_KAMI', when: 'beat==E_KAMI' }),
    npc('lk_popo', 'Lookout Attendant', 'civilian-apron', 20, 9, [
      cond('flag:cell_final_defeated', [say('attendant', 'The flowers have opened early this year. I like to think someone up there is showing off.')], [
        cond('done:C02', [say('attendant', 'Dende waters the garden twice a day. Kami only ever did it once. I have not told either of them.')], [
          cond('done:E_KAMI', [say('attendant', 'I set out two cups of tea this morning. It will take me some time to stop doing that.')], [say('attendant', 'Kami has been standing at the edge for days, looking down. He will not say what he sees.')]),
        ]),
      ]),
    ], { when: '!beat==E_KAMI' }),
    npc('q_dende', 'Dende', 'kami', 11, 10, [
      { t: 'once', id: 'dende_intro', steps: [
        say('dende', 'Hello! I\'m Dende. King Kai\'s voice reached us on New Namek. He said that Earth had lost its guardian, so I came as fast as I could.'),
        say('dende', 'I can heal people, and I\'m working on the Dragon Balls. I\'ve never been a guardian before. Please don\'t tell anyone I\'m nervous.'),
      ] },
      cond('quest:piccolo_training=none', [
        cond('beat<=T04', [
          say('dende', 'Piccolo, you and Kami have never fought as one with something to protect. I could set up a trial. Keep the training stone safe while you beat my sentinels.'),
          { t: 'quest', id: 'piccolo_training', op: 'start' },
        ], [say('dende', 'The Dragon Balls are nearly awake. If anybody gets hurt out there, bring them to me.')]),
      ], [
        cond('quest:piccolo_training=active', [
          cond('opened:side:Q_PICCOLO', [
            say('dende', 'You did it! There isn\'t a scratch on the stone. Kami would have pretended not to be impressed.'),
            { t: 'quest', id: 'piccolo_training', op: 'progress', key: 'trial' },
            { t: 'quest', id: 'piccolo_training', op: 'complete' },
          ], [
            say('dende', 'Are you ready for the trial?'),
            { t: 'ask', prompt: 'Begin the Lookout trial?', choices: [{ label: 'Begin', steps: [{ t: 'battle', stage: 'Q_PICCOLO' }] }, { label: 'Later', steps: [] }] },
            cond('opened:side:Q_PICCOLO', [
              say('dende', 'You did it! There isn\'t a scratch on the stone. Kami would have pretended not to be impressed.'),
              { t: 'quest', id: 'piccolo_training', op: 'progress', key: 'trial' },
              { t: 'quest', id: 'piccolo_training', op: 'complete' },
            ]),
          ]),
        ], [say('dende', 'Thank you for looking after me, too. It\'s a very big Lookout.')]),
      ]),
    ], { when: 'done:C02' }),
    chest('ch_lk_research', 26, 8, { item: 'research_part', n: 1, when: 'done:T01' }),
    chest('ch_lk1', 4, 9, { item: 'senzu_small', n: 2 }),
  );
  return m.build({ spawn: { x: 16, y: 16 }, music: 'lookout' });
}

/* ========================================================================== time_chamber */
function chamber(): MapDef {
  const m = new MB('time_chamber', 'Room of Spirit and Time', 36, 22, '.', 'void');
  m.border('#', 1);
  m.fill(2, 2, 32, 18, '.').speckle(',', '.', 8).fill(16, 2, 4, 18, '=').fill(2, 9, 32, 3, '=');
  m.row('pillar', 4, 4, 3, 12).row('pillar', 4, 16, 3, 12);
  m.e(
    exit('tc_to_lk', 16, 20, 4, 2, { map: 'lookout', x: 16, y: 6, facing: 'down' }),
    point('save', 'save_tc', 8, 12, { label: 'Save Terminal' }),
    point('heal', 'heal_tc', 28, 12, { label: 'Recovery Pad' }),
    foe('foe_t01', 'Training Sentinels', 'training-sentinel', 17, 7, { story: 'T01', aggro: 70, patrol: { dx: 24, dy: 0 } }),
    foe('foe_r01', 'Chamber Guardian', 'chamber-guardian', 17, 7, { story: 'R01', aggro: 70 }),
    npc('q_chamber_master', 'Chamber Overseer', 'training-sentinel', 28, 8, [
      cond('quest:chamber_mastery=none', [
        cond('done:T01', [
          say('overseer', 'One year of solitude recorded. Next exercise available: two sentinels and one guardian against three fighters. Cooperation is mandatory.'),
          { t: 'quest', id: 'chamber_mastery', op: 'start' },
        ], [say('overseer', 'Welcome. Local time runs at 365 days per day. Gravity is ten times normal. Snacks are to your left.')]),
      ], [
        cond('quest:chamber_mastery=active', [
          cond('opened:side:Q_CHAMBER', [
            say('overseer', 'Exercise complete. Cooperation rating: excellent. This unit would clap, if it had been built with the hands for it.'),
            { t: 'quest', id: 'chamber_mastery', op: 'progress', key: 'spar' },
            { t: 'quest', id: 'chamber_mastery', op: 'complete' },
          ], [
            { t: 'ask', prompt: 'Begin the three-fighter spar?', choices: [{ label: 'Begin', steps: [{ t: 'battle', stage: 'Q_CHAMBER' }] }, { label: 'Later', steps: [] }] },
            cond('opened:side:Q_CHAMBER', [
              say('overseer', 'Exercise complete. Cooperation rating: excellent. This unit would clap, if it had been built with the hands for it.'),
              { t: 'quest', id: 'chamber_mastery', op: 'progress', key: 'spar' },
              { t: 'quest', id: 'chamber_mastery', op: 'complete' },
            ]),
          ]),
        ], [say('overseer', 'No further exercises. You may stay. This unit does not get many visitors.')]),
      ]),
    ]),
    chest('ch_tc_research', 30, 4, { item: 'research_part', n: 1 }),
    chest('ch_tc1', 5, 17, { item: 'ki_capsule_large', n: 2 }),
  );
  return m.build({ spawn: { x: 17, y: 17 }, music: 'chamber', light: 'bright' });
}

/* ========================================================================== cell_games_approach */
function approach(): MapDef {
  const m = new MB('cell_games_approach', 'Cell Games Approach', 44, 26, ',', 'arena');
  m.border('#', 1);
  m.speckle('.', ',', 5);
  m.hpath(12, 1, 42, 4, '=').fill(30, 8, 12, 12, '=').vpath(12, 3, 22, 3, '=');
  m.fill(4, 3, 12, 6, '#').fill(4, 17, 12, 6, '#').fill(18, 3, 10, 5, '#');
  m.prop('tent', 5, 5, 4, 3).prop('tent', 10, 5, 4, 3).prop('tent', 5, 19, 4, 3).prop('tent', 10, 19, 4, 3).prop('stall', 20, 4, 4, 3).row('bench', 22, 10, 3, 6, 2, 1).row('tree', 2, 10, 2, 8);
  m.e(
    exit('ca_to_arena', 42, 11, 2, 4, { map: 'cell_games_arena', x: 3, y: 14, facing: 'right' }, { requires: 'flag:ponr_accepted', lockedText: 'Speak with the tournament official before entering the arena.' }),
    point('save', 'save_ca', 18, 13, { label: 'Save Terminal' }),
    point('heal', 'heal_ca', 22, 13, { label: 'First Aid Station' }),
    point('shop', 'shop_ca', 22, 9, { shop: 'cell_games_approach', label: 'Tournament Stall' }),
    point('travel', 'travel_ca', 4, 13, { label: 'Capsule Flyer' }),
    npc('ca_official', 'Tournament Official', 'announcer', 38, 13, [
      cond('flag:games_started', [say('official', 'The tournament is underway. Good luck. To all of us, I suppose.')], [
        cond('flag:ponr_accepted', [say('official', 'You are on the list. The ring is straight ahead. I will be behind this very solid desk.')], [
          say('official', 'Past this point there is no way back until the Games are decided. Rest, shop, and finish anything you would regret leaving undone.'),
          { t: 'ask', prompt: 'Enter the Cell Games arena?', choices: [
            { label: 'Not yet', steps: [] },
            { label: 'What would I leave undone?', steps: [{ t: 'loose_ends', who: 'official', before: 'G01' }] },
            { label: 'I\'m ready', steps: [{ t: 'set', flag: 'ponr_accepted' }, say('official', 'Then the path is open. My daughter is watching this on television. Please win.')] },
          ] },
        ]),
      ]),
    ], { facing: 'left' }),
    npc('q_healer', 'Medic', 'researcher', 20, 15, [
      cond('quest:earth_defenders=none', [
        cond('done:R01', [
          say('medic', 'We\'re setting up an aid station for the fighters, and we\'re short on everything. Three Senzu Fragments and two Antidotes would make a real difference.'),
          { t: 'quest', id: 'earth_defenders', op: 'start' },
        ], [say('medic', 'Bandages, splints, ice. I don\'t know what you pack for the end of the world.')]),
      ], [
        cond('quest:earth_defenders=active', [
          cond('item:senzu_small>=3 && item:antidote>=2', [
            say('medic', 'That\'s all of it! Whatever happens in that ring, nobody comes back to an empty tent. Thank you.'),
            { t: 'quest', id: 'earth_defenders', op: 'progress', key: 'supplies' },
            { t: 'quest', id: 'earth_defenders', op: 'complete' },
          ], [say('medic', 'Three Senzu Fragments and two Antidotes, please. The stall sells them.')]),
        ], [say('medic', 'We\'re stocked and ready. Now please don\'t give us a reason to use any of it.')]),
      ]),
    ]),
    npc('q_scientist', 'Field Scientist', 'researcher', 26, 18, [
      cond('quest:cell_games_witness=none', [
        cond('done:R02', [
          say('researcher', 'If we lose, someone should know what happened here. I\'m writing it down. Would you ask three of the spectators what they remember about Cell?'),
          { t: 'quest', id: 'cell_games_witness', op: 'start' },
        ], [say('researcher', 'He built that ring by hand, you know. He measured the tiles. I find that worse than the rest of it.')]),
      ], [
        cond('quest:cell_games_witness=active', [
          cond('flag:wit_a && flag:wit_b && flag:wit_c', [
            say('researcher', 'So many small, ordinary details. That\'s what makes it true. Thank you. I\'ll make sure it gets remembered.'),
            { t: 'quest', id: 'cell_games_witness', op: 'progress', key: 'report' },
            { t: 'quest', id: 'cell_games_witness', op: 'complete' },
          ], [say('researcher', 'Three spectators, please. They\'re around the tents and the benches.')]),
        ], [say('researcher', 'I left the last page blank. I\'d like you to be the ones who fill it.')]),
      ]),
    ]),
    npc('wit_a', 'Spectator', 'civilian', 8, 11, [
      say('civilian', 'I drove a delivery route through Ginger Town. Every porch light was still on. That is what I remember. All the porch lights.'),
      cond('quest:cell_games_witness=active && !flag:wit_a', [{ t: 'set', flag: 'wit_a' }, { t: 'quest', id: 'cell_games_witness', op: 'progress', key: 'witnesses' }]),
    ]),
    npc('wit_b', 'Spectator', 'civilian', 24, 11, [
      say('civilian', 'My neighbours packed up and left. I asked them where they were going, and nobody had an answer. So I came here.'),
      cond('quest:cell_games_witness=active && !flag:wit_b', [{ t: 'set', flag: 'wit_b' }, { t: 'quest', id: 'cell_games_witness', op: 'progress', key: 'witnesses' }]),
    ]),
    npc('wit_c', 'Spectator', 'civilian', 34, 17, [
      say('civilian', 'He was on every channel at once. He thanked the camera crew by name. Then he told us how long we had left.'),
      cond('quest:cell_games_witness=active && !flag:wit_c', [{ t: 'set', flag: 'wit_c' }, { t: 'quest', id: 'cell_games_witness', op: 'progress', key: 'witnesses' }]),
    ]),
    npc('ca_satan', 'Mr. Satan', 'mr-satan', 33, 9, [
      say('satan', 'Ha ha! Never fear, the World Champion is here! Mr. Satan will finish this Cell character in one punch!'),
      say('narrator', 'His hands are shaking. He has noticed that you noticed. He puts them behind his back.'),
    ]),
    chest('ch_ca1', 40, 21, { item: 'senzu_large', n: 1 }),
    chest('ch_ca2', 2, 22, { item: 'ki_capsule_large', n: 2 }),
  );
  return m.build({ spawn: { x: 5, y: 13 }, music: 'cellGames' });
}

/* ========================================================================== cell_games_arena */
function arena(): MapDef {
  const m = new MB('cell_games_arena', 'Cell Games Arena', 40, 28, '.', 'arena');
  m.border('#', 2);
  m.fill(1, 1, 38, 26, ',').fill(8, 7, 24, 15, '=').speckle('.', ',', 6).hpath(13, 1, 8, 3, '=');
  m.row('stand', 2, 2, 5, 7, 6, 3).row('stand', 2, 22, 5, 7, 6, 3);
  m.e(
    exit('cg_back', 0, 12, 2, 5, { map: 'cell_games_approach', x: 40, y: 13, facing: 'left' }, { requires: '!flag:games_started', lockedText: 'There is no turning back now.' }),
    foe('foe_g01', 'Perfect Cell', 'cell-perfect', 23, 14, { story: 'G01', aggro: 80 }),
    foe('foe_g02', 'Perfect Cell', 'cell-perfect', 23, 14, { story: 'G02', aggro: 80 }),
    foe('foe_g03', 'Cell Juniors', 'cell-junior', 22, 14, { story: 'G03', aggro: 80 }),
    foe('foe_g04', 'Cell Juniors', 'cell-junior', 22, 14, { story: 'G04', aggro: 80 }),
    foe('foe_g05', 'Perfect Cell', 'cell-perfect', 23, 14, { story: 'G05', aggro: 80 }),
    foe('foe_g06', 'A shape in the smoke', 'cell-super-perfect', 23, 14, { story: 'G06', aggro: 80, silhouette: true }),
    foe('foe_g07', 'Super Perfect Cell', 'cell-super-perfect', 23, 14, { story: 'G07', aggro: 80 }),
    npc('cg_satan', 'Mr. Satan', 'mr-satan', 12, 9, [
      cond('done:G02', [say('satan', 'That big fellow... he asked me to carry him over to the boy. I\'ve never been so scared in my life. But he asked.')], [say('satan', 'Stand back, everybody! The champion is... stretching!')]),
    ], { when: '!done:G04' }),
    npc('cg_vegeta', 'Vegeta', 'vegeta-base', 10, 17, [say('vegeta', 'Stop looking at me and look at him. If you die, I will have to fight that thing next.')], { when: 'beat>=G03 && beat<G07' }),
    point('save', 'save_cg', 3, 11, { label: 'Save Terminal', when: '!flag:games_started' }),
    point('heal', 'heal_cg', 3, 17, { label: 'Recovery Station', when: '!flag:games_started' }),
  );
  return m.build({ spawn: { x: 3, y: 14 }, music: 'cellGames' });
}

export const MAPS_C: MapDef[] = [island(), lookout(), chamber(), approach(), arena()];
