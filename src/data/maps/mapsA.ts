import type { MapDef } from '../../types/script';
import { MB, chest, cond, exit, foe, npc, point, say, zone } from './builder';

/* ========================================================================== landing_future (prologue) */
function landing(): MapDef {
  const m = new MB('landing_future', 'Frieza\'s Landing Plateau', 40, 26, ',', 'wasteland');
  m.border('#', 2);
  m.speckle('.', ',', 5);
  // dirt road winding from the time machine in the west to the ship in the east
  m.hpath(20, 3, 16, 3).vpath(15, 12, 22, 2).hpath(12, 15, 30, 3).vpath(29, 8, 14, 3).hpath(8, 29, 36, 3);
  // cliffs
  m.fill(8, 4, 8, 4, '#').fill(8, 8, 2, 2, '#').fill(18, 14, 6, 4, '#').fill(22, 20, 10, 3, '#').fill(4, 12, 6, 3, '#').fill(24, 3, 3, 5, '#').fill(34, 14, 4, 6, '#');
  m.prop('timemachine', 3, 22, 3, 2).prop('ship', 31, 3, 6, 4);
  m.row('rock', 10, 18, 3, 3).row('boulder', 18, 10, 3, 5, 2, 1).prop('rubble', 26, 10, 2, 1).prop('rubble', 12, 14, 2, 1).prop('rock', 20, 22).prop('rock', 6, 18);
  m.e(
    zone('intro', 3, 19, 6, 5, { script: [{ t: 'once', id: 'opening', steps: [{ t: 'cutscene', id: 'opening' }] }] }),
    point('sign', 'sign_controls', 6, 19, { text: 'Move: WASD / arrows. Interact: E / Enter / Space. Menu: Tab. Troopers ahead — walk into them (or press E) to fight. Big, charged, and multi-hit attacks show a Guard timing ring; routine hits are braced automatically.' }),
    npc('wit1', 'Witness', 'civilian', 9, 21, [say('civilian', 'You came out of thin air! In a machine shaped like an egg! Are you with them, or are you with us? Please say us.')]),
    npc('wit2', 'Survivor', 'civilian', 14, 9, [say('civilian', 'I came up here to photograph wildflowers. Then that ship came down. It\'s past the ridge, to the east. Don\'t go near it.')], { facing: 'left' }),
    chest('ch_land1', 8, 10, { item: 'senzu_small', n: 2 }),
    chest('ch_land2', 31, 19, { item: 'ki_capsule', n: 2 }),
    foe('foe_p01', 'Landing Troopers', 'landing-security', 21, 12, { story: 'P01', aggro: 70, patrol: { dx: 20, dy: 0 } }),
    foe('foe_p02', 'Mecha Frieza', 'mecha-frieza', 31, 10, { story: 'P02', aggro: 76 }),
  );
  return m.build({ spawn: { x: 5, y: 21 }, music: 'wasteland', weather: 'dust' });
}

/* ========================================================================== capsule_corp (hub) */
function capsule(): MapDef {
  const m = new MB('capsule_corp', 'Capsule Corporation', 40, 30, ',', 'city');
  m.border('#', 1);
  m.speckle('.', ',', 6);
  // paved courtyard
  m.fill(6, 11, 28, 15, '=').fill(18, 9, 4, 3, '=').fill(36, 13, 4, 4, '=');
  // low capsule-white planters frame the service square without narrowing its route
  m.prop('plaza_planter', 15, 16, 3, 1, false).prop('plaza_planter_b', 22, 16, 3, 1, false);
  // main building
  m.fill(8, 2, 24, 8, '#');
  m.prop('building_big', 8, 3, 6, 4).prop('building_big', 26, 3, 6, 4).prop('capsule_dome', 14, 2, 12, 7);
  m.row('tree', 3, 12, 4, 2).row('tree', 35, 20, 3, 2).row('lamp', 8, 11, 4, 8, 1, 1, true).row('bench', 12, 24, 2, 8, 2, 1);
  m.prop('car', 4, 22, 2, 1).prop('car', 31, 24, 2, 1);
  m.e(
    point('save', 'save_cc', 16, 13, { label: 'Save Terminal' }),
    point('heal', 'heal_cc', 24, 13, { label: 'Recovery Pod' }),
    point('shop', 'shop_cc', 12, 13, { shop: 'capsule_corp', label: 'Capsule Corp Supply' }),
    point('travel', 'travel_cc', 16, 24, { label: 'Capsule Flyer' }),
    // Bulma — also the R02 exam trigger and medicine quest giver
    npc('bulma', 'Bulma', 'bulma', 20, 13, [
      cond('beat==R02', [], [
        cond('flag:postgame_unlocked', [say('bulma', 'Welcome home. I\'ve turned the lab into a simulation room, if you miss being hit. None of it is real, so you can stop making that face.')], [
          cond('quest:medicine_route=none', [
            say('bulma', 'I\'m copying that heart medicine, in case anyone else ever needs it. I\'m three vials of sterile base short. If you see any in the field depots, grab them for me?'),
            { t: 'quest', id: 'medicine_route', op: 'start' },
          ], [
            cond('quest:medicine_route=active', [
              cond('item:lab_medicine>=3', [
                say('bulma', 'That\'s all three! Now nobody has to cross twenty years to bring us a bottle of medicine. Here, you\'ve earned these.'),
                { t: 'quest', id: 'medicine_route', op: 'progress', key: 'deliver' },
                { t: 'quest', id: 'medicine_route', op: 'complete' },
              ], [say('bulma', 'I need three vials. Try the Rocky Outskirts, South City and Gero\'s lab.')]),
            ], [say('bulma', 'I\'ve got coffee, a soldering iron, and a baby who will not nap. Go and save the world. I\'ll be here when you need something built.')]),
          ]),
        ]),
      ]),
    ], { story: 'R02' }),
    npc('researcher', 'Dr. Brief\'s Researcher', 'researcher', 27, 17, [
      cond('quest:gero_records=none', [
        cond('flag:gero_fled', [
          say('researcher', 'Gero kept voice logs. If you can find three of his recordings, I think I can work out how the energy drain works, and how to block it.'),
          { t: 'quest', id: 'gero_records', op: 'start' },
        ], [say('researcher', 'I took one of those probes apart. Every photograph on it is of the same man, going back twenty years.')]),
      ], [
        cond('quest:gero_records=active', [
          cond('item:gero_record>=3', [
            say('researcher', 'All three! I listened to them twice, and I wish I hadn\'t. But the drain makes sense now. This charm should block most of it.'),
            { t: 'quest', id: 'gero_records', op: 'progress', key: 'deliver' },
            { t: 'quest', id: 'gero_records', op: 'complete' },
          ], [say('researcher', 'I need three recordings. One is outside the mountain lab, and the others are on terminals inside.')]),
        ], [say('researcher', 'All that genius, and he spent it on a grudge. I went home and called my brother.')]),
      ]),
    ]),
    npc('q_bulma_parts', 'Capsule Engineer', 'researcher', 10, 19, [
      cond('quest:capsule_research=none', [
        cond('done:T01', [
          say('researcher', 'Bulma wants to monitor the chamber from outside, and I\'m missing three components. One is in South City, one is at the Lookout, and one is in the chamber itself.'),
          { t: 'quest', id: 'capsule_research', op: 'start' },
        ], [say('researcher', 'Bulma has a new idea. That usually means I don\'t sleep. Come back once somebody has been inside that chamber.')]),
      ], [
        cond('quest:capsule_research=active', [
          cond('item:research_part>=3', [
            say('researcher', 'That\'s everything. Now we\'ll know if anyone in there forgets to eat. Two of you did, by the way.'),
            { t: 'quest', id: 'capsule_research', op: 'progress', key: 'deliver' },
            { t: 'quest', id: 'capsule_research', op: 'complete' },
          ], [say('researcher', 'Three components: South City, the Lookout, and the chamber.')]),
        ], [say('researcher', 'The console is humming. It hums in B flat. Bulma says that\'s normal.')]),
      ]),
    ]),
    npc('chichi', 'Chi-Chi', 'chi-chi', 29, 20, [
      cond('flag:cell_final_defeated', [say('chichi', 'I still set three places at the table. Gohan says we should keep doing it. So we do.')], [
        cond('beat>=G01', [say('chichi', 'I packed enough lunch for three. They had better all come back and eat it.')], [
          cond('done:R01', [say('chichi', 'He went in there a little boy, and he came out taller than my shoulder. I missed a whole year in one day.')], [
            cond('done:H03', [say('chichi', 'He gets out of bed, he says hello, and he VANISHES. All these years married, and I have never once seen that man use a door.')], [
              cond('flag:goku_sick', [say('chichi', 'His fever is still high. He keeps mumbling about food. I\'m taking that as a good sign.')], [
                say('chichi', 'Has Gohan done his reading today? Androids or no Androids, those equations will not solve themselves.'),
              ]),
            ]),
          ]),
        ]),
      ]),
    ]),
    npc('yamcha', 'Yamcha', 'yamcha', 13, 21, [
      cond('flag:cell_final_defeated', [say('yamcha', 'He used to fall asleep during my stories. I\'d give a lot to bore him again.')], [
        cond('done:H03', [say('yamcha', 'I sat with him for days. I went to make one sandwich, and when I came back he\'d teleported out to save Piccolo.')], [
          cond('flag:goku_sick', [say('yamcha', 'He\'s asleep. The medicine is working, it\'s just slow. I\'ll sit with him. It\'s the one job here I\'m sure I can do.')], [say('yamcha', 'I trained for three years too, you know. I\'m just realistic about it.')]),
        ]),
      ]),
    ], { facing: 'right' }),
    npc('sim_bulma', 'Simulation Console', 'bulma', 31, 13, [
      cond('flag:postgame_unlocked', [
        say('bulma', 'SIMULATION READY. All opponents are rebuilt from battle data. All fighters are available, including the ones we miss. Please choose a scenario.'),
        {
          t: 'ask', prompt: 'Choose a simulation.', choices: [
            { label: 'Cell Junior Swarm (easy)', steps: [{ t: 'battle', stage: 'SIM_JUNIORS' }] },
            { label: 'Perfect Cell', steps: [{ t: 'battle', stage: 'SIM_PERFECT' }] },
            { label: 'Super Perfect Cell', steps: [{ t: 'battle', stage: 'SIM_SUPER' }] },
            { label: 'Not now', steps: [] },
          ],
        },
      ], [say('bulma', 'The simulation room isn\'t finished yet. Maybe after the tournament.')]),
    ], { when: 'flag:postgame_unlocked' }),
    chest('ch_cc1', 35, 7, { item: 'ki_capsule', n: 2, when: 'done:P02' }),
    chest('ch_cc2', 5, 6, { zeni: 250, when: 'done:P02' }),
    exit('cc_to_south', 38, 13, 2, 4, { map: 'south_city', x: 2, y: 15, facing: 'right' }),
  );
  return m.build({ spawn: { x: 20, y: 17 }, music: 'hub' });
}

/* ========================================================================== south_city */
function southCity(): MapDef {
  const m = new MB('south_city', 'South City', 48, 30, '.', 'city');
  m.border('#', 1);
  m.speckle(',', '.', 9);
  // roads: main avenue east–west, cross street, plaza
  m.hpath(14, 1, 46, 4, '=').vpath(22, 2, 27, 4, '=').fill(18, 11, 12, 10, '=');
  // building blocks
  m.fill(3, 3, 10, 7, '#').fill(26, 3, 12, 7, '#').fill(40, 3, 6, 7, '#').fill(3, 20, 9, 7, '#').fill(28, 20, 8, 7, '#').fill(40, 20, 6, 7, '#').fill(14, 3, 6, 5, '#');
  m.prop('building_big', 3, 4, 5, 4).prop('building_a', 8, 4, 5, 4).prop('building_big', 26, 4, 6, 4).prop('building_a', 32, 4, 5, 4).prop('building_b', 40, 4, 5, 4).prop('building_a', 14, 3, 5, 4);
  m.prop('building_a', 3, 21, 5, 4).prop('building_b', 8, 21, 4, 4).prop('building_a', 28, 21, 5, 4).prop('building_big', 33, 21, 3, 4).prop('building_b', 40, 21, 5, 4);
  m.row('lamp', 2, 13, 11, 4).row('tree', 2, 11, 6, 3, 1, 1).prop('fountain', 23, 15, 3, 3, true).row('car', 6, 18, 3, 8, 2, 1).prop('rubble', 36, 17, 2, 1).prop('rubble', 12, 17, 2, 1);
  m.e(
    exit('sc_to_cc', 0, 13, 2, 4, { map: 'capsule_corp', x: 36, y: 15, facing: 'left' }),
    exit('sc_to_rocky', 46, 13, 2, 4, { map: 'rocky_outskirts', x: 5, y: 20, facing: 'right' }),
    point('shop', 'shop_sc', 18, 12, { shop: 'south_city', label: 'South City Market' }),
    point('save', 'save_sc', 29, 12, { label: 'Save Terminal' }),
    point('heal', 'heal_sc', 22, 12, { label: 'First Aid Tent' }),
    foe('foe_a01', 'Recon Probes', 'recon-probe', 27, 16, { story: 'A01', aggro: 70, patrol: { dx: 0, dy: 24 } }),
    npc('q_shelter_keeper', 'Shelter Keeper', 'civilian', 5, 15, [
      cond('quest:android_evacuations=none', [
        cond('done:A01', [
          say('civilian', 'I\'ve got forty people in this shelter, and I can still hear two more calling from outside. The probes won\'t let them move. Can you reach them?'),
          { t: 'quest', id: 'android_evacuations', op: 'start' },
        ], [say('civilian', 'Keep away from the plaza. Something up there keeps taking our picture.')]),
      ], [
        cond('quest:android_evacuations=active', [
          cond('flag:evac1_rescued && flag:evac2_rescued', [
            say('civilian', 'Forty-one, forty-two. That\'s everybody. That\'s everybody! Take these supplies, please. You\'ll need them more than we do.'),
            { t: 'quest', id: 'android_evacuations', op: 'progress', key: 'report' },
            { t: 'quest', id: 'android_evacuations', op: 'complete' },
          ], [say('civilian', 'I can still hear them. One is in the east alley, and one is by the south garage.')]),
        ], [say('civilian', 'Someone started a card game down here. That\'s how I know we\'re going to be fine.')]),
      ]),
    ], { facing: 'right' }),
    // two rescue sites
    foe('qf_evac1', 'Pinning Probes', 'recon-probe', 40, 16, { fight: 'Q_EVAC1', aggro: 60, when: 'quest:android_evacuations=active && !opened:defeated:qf_evac1' }),
    npc('q_civ1', 'Trapped Civilian', 'civilian', 43, 16, [
      { t: 'quest', id: 'android_evacuations', op: 'progress', key: 'rescued' },
      say('civilian', 'I\'ve been lying under that car for an hour! Which way is the shelter? Never mind, I\'m already running!'),
      { t: 'set', flag: 'evac1_rescued' },
      { t: 'hide', entity: 'q_civ1' },
    ], { when: 'quest:android_evacuations=active && opened:defeated:qf_evac1 && !flag:evac1_rescued' }),
    foe('qf_evac2', 'Pinning Drone', 'drain-drone', 12, 24, { fight: 'Q_EVAC2', aggro: 60, when: 'quest:android_evacuations=active && !opened:defeated:qf_evac2' }),
    npc('q_civ2', 'Trapped Civilian', 'civilian', 14, 24, [
      { t: 'quest', id: 'android_evacuations', op: 'progress', key: 'rescued' },
      say('civilian', 'I thought nobody could hear me. Thank you for listening.'),
      { t: 'set', flag: 'evac2_rescued' },
      { t: 'hide', entity: 'q_civ2' },
    ], { when: 'quest:android_evacuations=active && opened:defeated:qf_evac2 && !flag:evac2_rescued' }),
    point('pickup', 'pk_med_sc', 38, 12, { item: 'lab_medicine', n: 1, label: 'Medicine Crate' }),
    chest('ch_sc_research', 37, 24, { item: 'research_part', n: 1, when: 'done:T01' }),
    chest('ch_sc1', 2, 24, { item: 'senzu_small', n: 2 }),
    npc('sc_civilian', 'Shopkeeper', 'civilian', 34, 18, [
      cond('beat>=C01', [say('civilian', 'My sister lives in Ginger Town. She always picks up on the second ring. She always does.')], [say('civilian', 'Are those Capsule Corp robots? No? Then why is one of them looking at me?')]),
    ]),
  );
  return m.build({ spawn: { x: 3, y: 15 }, music: 'city', encounters: 'south_city', encounterRate: 0.011 });
}

export const MAPS_A: MapDef[] = [landing(), capsule(), southCity()];
