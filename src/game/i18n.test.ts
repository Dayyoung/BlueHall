import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getLocalizedEarthLandZone,
  getLocalizedEarthSeaZone,
  getLocalizedPlanetName,
  getLocalizedSpeciesName,
  getLocalizedWeaponTierName,
  getTranslations,
} from './i18n';
import { FISH_CATALOG, WEAPON_UPGRADE_TIERS } from './rules';

describe('i18n Korean / English localization & Blue Hole title restoration', () => {
  it('restores Blue Hole title in both Korean and English without legacy third-party brand terms', () => {
    const ko = getTranslations('ko');
    const en = getTranslations('en');

    assert.match(ko.appTitle, /블루홀/);
    assert.match(ko.titleEmblemMain, /블루홀/);
    assert.match(en.appTitle, /Blue Hole/i);
    assert.match(en.titleEmblemMain, /BLUE HOLE/i);

    const legacyBrandRegex = /dave|bancho|cooksta|marinca|sushi|wasabi|반쵸|초밥|스시|와사비/i;
    assert.doesNotMatch(ko.appTitle, legacyBrandRegex);
    assert.doesNotMatch(en.appTitle, legacyBrandRegex);
    assert.doesNotMatch(ko.titleDesc(FISH_CATALOG.length), legacyBrandRegex);
    assert.doesNotMatch(en.titleDesc(FISH_CATALOG.length), legacyBrandRegex);
  });

  it('provides distinct Korean and English labels for the Settings Hamburger Menu', () => {
    const ko = getTranslations('ko');
    const en = getTranslations('en');

    assert.equal(ko.settingsBtn, '설정');
    assert.equal(en.settingsBtn, 'Settings');
    assert.equal(ko.menuSound, '소리');
    assert.equal(en.menuSound, 'Sound');
    assert.equal(ko.menuPause, '일시정지');
    assert.equal(en.menuPause, 'Pause');
    assert.equal(ko.menuRestart, '새로고침');
    assert.equal(en.menuRestart, 'Restart');
    assert.equal(ko.menuLanguage, '언어 설정');
    assert.equal(en.menuLanguage, 'Language');
    assert.notEqual(ko.menuSoundOn, en.menuSoundOn);
    assert.notEqual(ko.menuSoundOff, en.menuSoundOff);
  });

  it('localizes all 6 weapon upgrade tiers across ocean, land, and sky domains', () => {
    for (const tier of WEAPON_UPGRADE_TIERS) {
      for (const domain of ['ocean', 'land', 'sky'] as const) {
        const koName = getLocalizedWeaponTierName(tier, domain, 'ko');
        const enName = getLocalizedWeaponTierName(tier, domain, 'en');
        assert.ok(koName.length > 0);
        assert.ok(enName.length > 0);
        assert.notEqual(koName, enName);
      }
    }
  });

  it('localizes planet names, Earth zones, and wildlife species names', () => {
    assert.equal(getLocalizedPlanetName('earth', 'ko'), '지구');
    assert.equal(getLocalizedPlanetName('earth', 'en'), 'Earth');
    assert.equal(getLocalizedPlanetName('xenovia', 'ko'), '제노비아');
    assert.equal(getLocalizedPlanetName('xenovia', 'en'), 'Xenovia');

    assert.match(getLocalizedEarthSeaZone('coral_trench', 'ko'), /블루홀/);
    assert.match(getLocalizedEarthSeaZone('coral_trench', 'en'), /Blue Hole/);
    assert.match(getLocalizedEarthLandZone('south_africa', 'ko'), /사바나/);
    assert.match(getLocalizedEarthLandZone('south_africa', 'en'), /Savanna/);

    const sample = FISH_CATALOG[0];
    assert.equal(getLocalizedSpeciesName(sample, 'ko'), sample.nameKo);
    assert.equal(getLocalizedSpeciesName(sample, 'en'), sample.nameEn);
  });
});
