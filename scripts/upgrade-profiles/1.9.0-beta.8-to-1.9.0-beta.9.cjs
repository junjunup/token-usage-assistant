// Stages 18-23: previous tag v1.9.0-beta.8 -> 1.9.0-beta.9. 16 platforms (T21.2 added the Kimi organization balance;
// 10 with quota), DeepSeek balance; the new preference since beta.8 (menubarAccount, T20.2) has a default, so beta.8
// settings load unchanged; the new build keeps preferences it does not know (T8.2).
module.exports = {
  from: ['1.9.0-beta.8'],
  to: '1.9.0-beta.9',
  oldVersionCheck: 'oldPackageRecognized',
  newVersionCheck: 'newPackageIs190Beta9',
  seedStage: '190beta8',
  loadStage: '190beta9',
  deepseekAccount: true,
  platforms: { check: 'sixteenPlatformCapabilitiesPresent', count: 16, quota: 10, deepseekBalance: true },
  rollbackLabel: '190Beta8',
  association: true,
  // Since beta.7 account history is in history.sqlite (T4.1): no history.json to compare.
  oldHistory: 'sqlite',
  unknownPreferencesKept: true,
};
