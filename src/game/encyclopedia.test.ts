import test from 'node:test';
import assert from 'node:assert/strict';
import { FISH_CATALOG } from './rules';
import {
  EXTRA_REAL_MARINE_SPECIES_IDS,
  NEW_REAL_MARINE_SPECIES_IDS,
  UPGRADED_MARINE_MODEL_IDS,
} from './marineModels';
import {
  ENCYCLOPEDIA_CHAPTERS,
  buildCaughtSpeciesStatsMap,
  classifyEncyclopediaChapter,
  filterEncyclopediaEntries,
  getAllEncyclopediaEntries,
  getEncyclopediaChapterCounts,
  getEncyclopediaEntryById,
  resolveSpeciesHuntDestination,
} from './encyclopedia';

test('1. Animal Encyclopedia includes every single species in FISH_CATALOG with rich Korean entries', () => {
  const entries = getAllEncyclopediaEntries();
  assert.equal(entries.length, FISH_CATALOG.length);
  assert.equal(entries.length >= 144, true);

  const seenIds = new Set<string>();
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    assert.equal(entry.bookNumber, i + 1);
    assert.equal(entry.folioCode, `No.${String(i + 1).padStart(3, '0')}`);
    assert.equal(seenIds.has(entry.species.id), false);
    seenIds.add(entry.species.id);

    assert.equal(entry.summaryKo.length >= 20, true, `${entry.species.id} needs rich summaryKo`);
    assert.equal(entry.funFactKo.length >= 12, true, `${entry.species.id} needs funFactKo`);
    assert.equal(entry.habitatLocationsKo.length >= 1, true, `${entry.species.id} needs habitat`);
    assert.equal(entry.signatureAttackTitleKo.length >= 2, true);
  }
});

test('2. Chapter taxonomy covers all 6 animal categories and sums cleanly to total species', () => {
  const entries = getAllEncyclopediaEntries();
  const counts = getEncyclopediaChapterCounts(entries);

  assert.equal(counts.all, entries.length);
  const subTotal =
    counts.ocean_fish +
    counts.whales +
    counts.monsters_wonders +
    counts.land +
    counts.sky +
    counts.alien;
  assert.equal(subTotal, entries.length);

  for (const ch of ENCYCLOPEDIA_CHAPTERS) {
    assert.equal(counts[ch.id] > 0, true, `Chapter ${ch.id} should be populated`);
  }

  assert.equal(classifyEncyclopediaChapter('blue_whale'), 'whales');
  assert.equal(classifyEncyclopediaChapter('sperm_whale'), 'whales');
  assert.equal(classifyEncyclopediaChapter('sea_otter'), 'whales');
  assert.equal(classifyEncyclopediaChapter('walrus_arctic'), 'whales');
  assert.equal(classifyEncyclopediaChapter('elephant_seal'), 'whales');
  assert.equal(classifyEncyclopediaChapter('megamouth_shark'), 'whales');
  assert.equal(classifyEncyclopediaChapter('giant_squid'), 'monsters_wonders');
  assert.equal(classifyEncyclopediaChapter('anglerfish'), 'monsters_wonders');
  assert.equal(classifyEncyclopediaChapter('chambered_nautilus'), 'monsters_wonders');
  assert.equal(classifyEncyclopediaChapter('dumbo_octopus_real'), 'monsters_wonders');
  assert.equal(classifyEncyclopediaChapter('frilled_shark'), 'monsters_wonders');
  assert.equal(classifyEncyclopediaChapter('sea_bunny_slug'), 'monsters_wonders');
  assert.equal(classifyEncyclopediaChapter('moorish_idol'), 'ocean_fish');
  assert.equal(classifyEncyclopediaChapter('tiger_shark'), 'ocean_fish');
  assert.equal(classifyEncyclopediaChapter('blue_marlin'), 'ocean_fish');
  assert.equal(classifyEncyclopediaChapter('african_lion'), 'land');
  assert.equal(classifyEncyclopediaChapter('golden_eagle'), 'sky');
  assert.equal(classifyEncyclopediaChapter('mars_alien'), 'alien');
  assert.equal(classifyEncyclopediaChapter('alien_abyss_leviathan'), 'alien');
});

test('3. Detail lookup, Korean/English search, chapter filter, and caught-only filter work accurately', () => {
  const entries = getAllEncyclopediaEntries();

  const squid = getEncyclopediaEntryById('giant_squid');
  assert.ok(squid);
  assert.equal(squid.species.nameKo, '심해 대왕오징어');
  assert.equal(squid.sizeGradeKo.includes('초대형'), true);
  assert.equal(squid.rivalNamesKo.length > 0, true);

  const searchSquid = filterEncyclopediaEntries(entries, {
    chapterId: 'all',
    query: '대왕오징어',
  });
  assert.equal(searchSquid.some((e) => e.species.id === 'giant_squid'), true);

  const searchDunk = filterEncyclopediaEntries(entries, {
    chapterId: 'monsters_wonders',
    query: '둔클레오스테우스',
  });
  assert.equal(searchDunk.length, 1);
  assert.equal(searchDunk[0].species.id, 'dunkleosteus_monster');

  const searchEnglish = filterEncyclopediaEntries(entries, {
    chapterId: 'whales',
    query: 'Blue Whale',
  });
  assert.equal(searchEnglish.some((e) => e.species.id === 'blue_whale'), true);

  const caughtMap = buildCaughtSpeciesStatsMap([
    { speciesId: 'clownfish', count: 2, stars: 3 },
    { speciesId: 'bluetang', count: 1, stars: 2 },
  ]);
  const caughtOnly = filterEncyclopediaEntries(entries, {
    chapterId: 'all',
    query: '',
    onlyCaught: true,
    caughtIds: new Set(caughtMap.keys()),
  });
  assert.equal(caughtOnly.length, 2);
});

test('4. resolveSpeciesHuntDestination resolves valid hunt destinations for all 144 species across Ocean, Land, Sky, and Alien Planets', () => {
  for (const species of FISH_CATALOG) {
    const dest = resolveSpeciesHuntDestination(species.id);
    assert.equal(dest.speciesId, species.id);
    assert.equal(dest.speciesNameKo, species.nameKo);
    assert.equal(dest.destinationLabelKo.length >= 3, true);
    assert.equal(dest.targetDepthMeters > 0, true);
  }

  // Deep abyssal Giant Squid -> Earth Ocean deep zone
  const squidDest = resolveSpeciesHuntDestination('giant_squid');
  assert.equal(squidDest.planetId, 'earth');
  assert.equal(squidDest.domain, 'ocean');
  assert.equal(squidDest.targetDepthMeters >= 200, true);

  // Colossal Blue Whale -> Antarctic Ocean
  const blueWhaleDest = resolveSpeciesHuntDestination('blue_whale');
  assert.equal(blueWhaleDest.planetId, 'earth');
  assert.equal(blueWhaleDest.domain, 'ocean');
  assert.equal(blueWhaleDest.earthSeaZone, 'antarctic');

  // African Lion -> Earth Land South Africa Savanna
  const lionDest = resolveSpeciesHuntDestination('african_lion');
  assert.equal(lionDest.planetId, 'earth');
  assert.equal(lionDest.domain, 'land');
  assert.equal(lionDest.earthLandZone, 'south_africa');

  // Golden Eagle -> Earth Sky
  const eagleDest = resolveSpeciesHuntDestination('golden_eagle');
  assert.equal(eagleDest.planetId, 'earth');
  assert.equal(eagleDest.domain, 'sky');

  // Mars Alien -> Mars Land
  const marsAlienDest = resolveSpeciesHuntDestination('mars_alien');
  assert.equal(marsAlienDest.planetId, 'mars');
  assert.equal(marsAlienDest.domain, 'land');

  // Alien Abyss Leviathan -> Aquaris Ocean
  const leviathanDest = resolveSpeciesHuntDestination('alien_abyss_leviathan');
  assert.equal(leviathanDest.planetId, 'aquaris');
  assert.equal(leviathanDest.domain, 'ocean');
});

test('5. All 54 newly added real-world marine species exist in catalog, encyclopedia, Earth oceans, and volumetric models', () => {
  assert.equal(NEW_REAL_MARINE_SPECIES_IDS.length, 34);
  assert.equal(EXTRA_REAL_MARINE_SPECIES_IDS.length, 20);
  assert.equal(UPGRADED_MARINE_MODEL_IDS.size >= 85, true);

  const allAdded = [...NEW_REAL_MARINE_SPECIES_IDS, ...EXTRA_REAL_MARINE_SPECIES_IDS];
  for (const id of allAdded) {
    const entry = getEncyclopediaEntryById(id);
    assert.ok(entry, `Missing encyclopedia entry for ${id}`);
    assert.equal(entry.summaryKo.length >= 25, true, `${id} needs custom Korean lore`);
    assert.equal(entry.funFactKo.length >= 20, true, `${id} needs custom Korean fun fact`);
    assert.equal(
      entry.habitatLocationsKo.every((loc) => loc !== '에메랄드 해구 · 전 해역'),
      true,
      `${id} should list authentic Earth ocean zone(s) instead of generic fallback`
    );

    const dest = resolveSpeciesHuntDestination(id);
    assert.equal(dest.planetId, 'earth', `${id} must inhabit Earth`);
    assert.equal(dest.domain, 'ocean', `${id} must inhabit Earth ocean`);
    assert.equal(UPGRADED_MARINE_MODEL_IDS.has(id), true, `${id} must have volumetric marine model`);
  }
});
