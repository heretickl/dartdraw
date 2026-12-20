/* The scoring app's Help topics and first-time tips, in English (spec docs/superpowers/specs/2026-12-20-scoring-help-design.md).
   Bahasa Malaysia is help.ms.js with the same keys, topic ids and related ids. A body line that starts "1. " is a step.
   Topics marked accounts: true show only when this site has player accounts. */
var DD_HELP_EN = {
  ui: {
    open: 'Help',
    close: 'Close',
    allTopics: 'All topics',
    search: 'Search help',
    noResults: 'Nothing matches that. Try another word.',
    related: 'Related',
    gameKept: 'Your game is kept. Close Help to carry on.',
    gotIt: 'Got it',
    moreHelp: 'More help',
    help: 'Help',
    tipsAgain: 'Show tips again',
    tipsReset: 'Tips will show again'
  },
  topics: [
    { id: 'first', title: 'Your first game', related: ['setup', 'normal', 'easy'], body: [
      '1. Type both players’ names.',
      '2. Pick a game: 501, Cricket or Choice (a mix of both).',
      '3. Pick how many legs: best of 1, 3, 5, 7 or 9.',
      '4. Tap START GAME.',
      '5. Each player throws one dart at the bull. Tap who was closest; they start leg 1.',
      '6. After each turn, enter the score and tap ENTER.',
      '7. When someone wins enough legs, you’ll see the match summary. Tap REMATCH to play again.'
    ] },
    { id: 'setup', title: 'Setting up a game', related: ['first', 'choice', 'bull'], body: [
      'Type a name for each player. Player 1 is blue, Player 2 is gold.',
      '501: each player starts on 501 and must finish on a double.',
      'Cricket: close 20 to 15 and the bull, and score points on numbers your opponent hasn’t closed.',
      'Choice: each leg is 501 or Cricket, set below the best-of buttons.',
      'Best of: the first to win more than half the legs wins the match.',
      "Turn limit: pick 10–25 turns each. When it's reached, the lower 501 score (or more Cricket points) wins the leg; if level, one extra turn each, then nearest to the bull."
    ] },
    { id: 'bull', title: 'The bull throw', related: ['first', 'choice'], body: [
      'Before leg 1, each player throws one dart at the bull.',
      'Tap the player who was closest. They throw first in leg 1.',
      'After that, players take turns to start each leg.'
    ] },
    { id: 'normal', title: 'Scoring a turn total (Normal mode)', related: ['easy', 'bust', 'fix'], body: [
      '1. Type what the player scored with three darts, then tap ENTER.',
      '2. Or tap a quick score (26, 41, 45, 60, 85, 100, 121, 140, 180) to enter it straight away.',
      'Tap NO SCORE if all three darts missed or it was a bust.',
      'A turn can’t be more than 180. Totals three darts can’t make, like 179, show “That score is not possible.”',
      'Tap ⌫ to delete a digit, or UNDO to take back the last turn.',
      'Switch to Easy mode in settings if you’d rather tap each dart.'
    ] },
    { id: 'easy', title: 'Scoring dart by dart (Easy mode)', related: ['normal', 'bust', 'fix'], body: [
      '1. Pick SINGLE, DOUBLE or TREBLE.',
      '2. Tap the number you hit. It goes back to SINGLE after each dart.',
      '3. After three darts, tap ENTER.',
      '25, Bull and Miss ignore Double and Treble: 25 is the outer bull, Bull is 50, and a missed dart shows M.',
      'Tap ⌫ to take back a dart before ENTER, or UNDO to take back the last turn.',
      'The THIS TURN box shows each dart, what’s scored so far and what will be left.'
    ] },
    { id: 'bust', title: 'Bust and checkout', related: ['normal', 'easy', 'fix'], body: [
      'Bust: a score that would leave 1, go below 0, or reach 0 without a double. The turn scores nothing.',
      'If you enter a bust, the app asks “NO SCORE?”. Tap NO SCORE to confirm, or CANCEL to change it.',
      'Checkout: when a player finishes on 0 with a double, the app asks which dart finished it (1st, 2nd or 3rd).',
      'Checkout hints (in settings) suggest a finish when a player can check out.'
    ] },
    { id: 'fix', title: 'Fixing a past turn', related: ['normal', 'easy', 'cricket'], body: [
      'Before ENTER: tap ⌫ to delete what you typed or the last dart.',
      'Straight after ENTER: tap UNDO to take back the last turn.',
      'Older turns: tap the back arrow at the top during a game to see the leg’s turns. Tap a score to change it. Later turns are worked out again.',
      'Once a saved game is stored, its turns can’t be changed.'
    ] },
    { id: 'cricket', title: 'Cricket', related: ['fix', 'choice'], body: [
      'The numbers are 20 down to 15, and the bull. Three marks close a number.',
      'Tap D beside a number for a double, T for a treble, or the number itself for a single. The bull has no treble.',
      'Once you close a number, more hits score its points, until your opponent closes it too. A number both players closed is struck through.',
      'Tap MISS for a dart that scored nothing. After three darts, tap ENTER.',
      'To win, close every number and have at least as many points as your opponent.'
    ] },
    { id: 'choice', title: 'Choice matches', related: ['setup', 'bull', 'cricket'], body: [
      'In a Choice match each leg is either 501 or Cricket.',
      'At setup, every leg has its own 501 | CRICKET switch. The lit side is the game for that leg.',
      'The last leg is the decider: the players throw at the bull again. The closest player chooses: start the leg (the other player then picks 501 or Cricket), or pick the game (the other player throws first).'
    ] },
    { id: 'settings', title: 'Settings and the screen', related: ['normal', 'easy', 'first'], body: [
      'Tap the gear at the top right to open settings.',
      'Normal mode: type each turn’s total. Easy mode: tap each dart.',
      'Checkout hints: on or off.',
      'END THIS GAME stops the game; its scores are lost.',
      'Show tips again brings back the first-time tips.',
      'The screen keeps one size for your device. Turn your phone or tablet sideways for the wide layout.'
    ] },
    { id: 'over', title: 'Match over', related: ['first', 'fix'], body: [
      'The summary shows the winner, each player’s average and the legs.',
      'REMATCH plays the same game again with the same players.',
      'NEW GAME goes back to setup.'
    ] },
    { id: 'login', accounts: true, title: 'Logging in, or playing as a guest', related: ['scorecard', 'saved'], body: [
      'Log in to save your games to your scorecard, or tap Play as guest to play without saving.',
      'New here? Create an account and confirm your email.',
      'Forgot your password? Use the link on the login screen to get a new one by email.'
    ] },
    { id: 'scorecard', accounts: true, title: 'Your scorecard', related: ['saved', 'friends'], body: [
      'Your scorecard shows your 3-dart average for 501 and your marks per round for Cricket.',
      'Use the tabs to see 501, Cricket and your matches. Tap a match for its details.'
    ] },
    { id: 'friends', accounts: true, title: 'Friends', related: ['scorecard', 'saved'], body: [
      'Add a friend by email. If they have an account, they get a request to accept.',
      'A linked friend’s games count on both scorecards.',
      'You can also add a friend without an account; their games count for you only.'
    ] },
    { id: 'saved', accounts: true, title: 'Saved games and no signal', related: ['scorecard', 'fix'], body: [
      'When you’re logged in, you’re Player 1 and choose your opponent before the game.',
      'The game is saved at match over. With no signal, it’s saved when you’re back online.',
      'Once saved, its turns can’t be changed.'
    ] }
  ],
  tips: {
    setup: 'Type both names, pick a game and how many legs, then tap START GAME.',
    bull: 'Each player throws one dart at the bull. Tap who was closest.',
    choice: 'The player closest to the bull chooses: start the leg, or pick the game.',
    normal: 'Type the turn’s total, or tap a quick score, then ENTER.',
    easy: 'Pick Single, Double or Treble, then tap the number. Three darts, then ENTER.',
    cricket: 'Tap D or T beside a number, or the number for a single. Three darts, then ENTER.',
    turns: 'Tap a score to change it. Later turns are worked out again.',
    over: 'Tap REMATCH to play again, or NEW GAME to change the setup.'
  }
};
if (typeof module === 'object' && module.exports) module.exports = DD_HELP_EN;
