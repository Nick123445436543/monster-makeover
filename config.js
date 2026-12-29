// Y8 ids and names. Copy them from the Y8 portal, tab "SDK Initialization". They are public, so they may ship.
// Empty APP_ID = the SDK is never started: no ads are offered and the game plays without it.
var MM = globalThis.MM || (globalThis.MM = {});
MM.CONFIG = { APP_ID: '6b3389bd851b5ce5def1a802', GAME_ID: '316013', TABLE: 'Most Stars', // all stars ever earned, repeats included. The name must match the portal
  // n: number in the tracking, never change it. key: from the portal, tab Achievements; empty = earned in the game, not sent to Y8
  ACH: {
    clean: { n: 1, title: 'Squeaky Clean', key: 'd8e6efdb6a99d1f75080' }, // finish the first monster
    tickle: { n: 2, title: 'Tickle Time', key: '5ca7f87fc1f67bec3b27' }, // make a monster giggle by rubbing its belly
    smile: { n: 3, title: 'Shiny Smile', key: '58071d44cc03e827a4c6' }, // brush all ten teeth
    eye: { n: 4, title: 'Sharp Eye', key: '50b6fc05b47fd387a5eb' }, // three stars with the picture turned over, no peek, no second try
    dress: { n: 5, title: 'Monster Stylist', key: 'ef5ad707392c4294e7ba' }, // give an album monster a new look
    bugs: { n: 6, title: 'Bug Catcher', key: '2714c4f4a9a0faa77129' }, // catch every bug on a monster
    album: { n: 7, title: 'Full Album', key: '210c0630fdbbc66c6639' }, // all twelve monsters
    gold: { n: 8, title: 'All Gold', key: '1fe37ed2927ce6f21929' } // three stars on all twelve
  } };
