# What the game reports to Y8

Each event is a name and one number. Nothing about the person is sent. In the Y8 report (track.y8.com, Custom Events: User Distribution) pick an event name to see how often each number came in.

Jobs: 1 sponge, 2 shower, 3 clipper, 4 dressing, 5 slime, 6 crust, 7 junk, 8 bugs, 9 teeth.
Ads: 1 super sponge, 2 next item early, 3 second try.

| Event | Number | What it tells you |
|---|---|---|
| `session_start` | 1 new, 2 returning (has finished a monster before) | How many players come back |
| `tutorial_step` | 1 first rub, 2 mud off, 3 foam off, 4 hair cut, 5 first thing picked, 6 finished, 7 went on to monster 2 | Where new players quit. Everyone passes them in this order, so a drop is a real drop |
| `monster_start`, `monster_done` | which monster, 1 = first ever | How far players get, and which monster loses them |
| `time_sponge`, `time_shower`, `time_clipper`, `time_style`, `time_slime`, `time_crack`, `time_pull`, `time_bugs`, `time_teeth` | seconds | Which job drags |
| `stars` | 1 to 3 | Whether players match the picture |
| `album_open` | monsters finished | Whether players look at the album |
| `dress_up` | 1 to 12, which album monster | Whether the free dress-up is used |
| `achievement` | 1 Squeaky Clean, 2 Tickle Time, 3 Shiny Smile, 4 Sharp Eye, 5 Monster Stylist, 6 Bug Catcher, 7 Full Album, 8 All Gold | How many earn each one, once per player and browser |
| `total_stars` | all stars earned so far | Sent after each monster; the leaderboard score |
| `board_open` | stars at that moment | Whether anyone looks at the leaderboard |
| `first_input` | seconds from start to the first click or touch, once per visit | Whether the start screen loses people |
| `first_win` | seconds of play to the first cleaned area, once per visit | Whether the first reward comes fast enough |
| `alive_60`, `alive_180` | 1, once per visit | Still playing after 1 and 3 minutes. Divide by `session_start`. Safer than `session_end`, which gets lost when the page closes |
| `golden` | the extra stars it paid | How often a golden monster is finished |
| `daily_gift` | things unlocked so far | Whether returning players open the gift |
| `ad_offer` | ad | How often each ad button was shown, at most once per monster |
| `ad_click` | ad | Which ads they pick. Divide by `ad_offer` |
| `ad_paid` | ad | Watched to the end and paid out |
| `ad_request`, `ad_result` | see `sdk.js` (`AD_CODE`): 1 watched, 2 closed early, 3 no ad ready, 4 too many, 10 ad blocker | Whether Y8 has ads to show |
| `retry_stars` | 1 to 3 | Stars after the second-try ad |
| `touch` | 1, once per visit | How many play by touch |
| `play` | 1, once per visit | Pressed Play on the start screen. Divide by `session_start`: the rest left before playing |
| `temper` | 1 ticklish, 2 tool thief, 3 sleepy, 4 mud thrower, 5 scared of water | How often each temper came up |
| `temper_ok` | the same numbers | How often it was treated right. Far below `temper`: players don't understand that one |
| `quit_where` | the job, or 10 walking in, 11 result, 12 album, 13 free dress-up | The screen that loses players |
| `quit_monster` | the monster they were on; on the result screen, the one just finished | The monster that loses players |
| `session_monsters` | monsters finished this visit | How long a visit is, in monsters |
| `session_end` | seconds | How long a visit is |

The last four are sent while the page closes, so some get lost, more of them on phones. Compare shares, not totals.
