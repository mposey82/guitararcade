# K-045 UI/UX sweep report (QA, review only; no source edited)

Build: read-only worktree of main (HEAD 245fd52) served on localhost:8791. Chromium via Playwright, fake mic, deviceScaleFactor 1, 390x844 and 360x740. All files are in /tmp/claude-0/s/288994099184/scratchpad/ui_sweep/. Scripts: arc.js, a2.js, a3.js, o.js, c*.js, h*.js.

## Summary
17 findings: 2 high, 9 medium, 6 low.
No `pageerror` on any page at either size. Console errors: only `fonts.googleapis.com` requests blocked by this sandbox (guide and cards, see U-10). A repeated `startsWith` of null error appeared only after I forced a Hollowstring battle with a null background through the console; that is my harness, not reported as a bug.
No horizontal overflow past the screen edge on any page (measured with getBoundingClientRect().right > innerWidth, except the guide's intentionally scrolling chip row).
UI share in play (measured): top bar 60 px on every game = 7.1% at 844 and 8.1% at 740. Night Drive and Moonfall add a 152 px tab strip: (60+152)/844 = 25.1% and /740 = 28.6%. All inside the one-third rule.

## Findings

**U-01 HIGH. Hollowstring town, 360x740.** The Map / List / Menu buttons are 36x46, 34x46 and 38x46 px (measured). "Map" is clipped to "Ma" and "Menu" spills outside its button. At 390 they are fine. Screenshots: hs_town_360.png, c_hs360crop.png. Rule: §6 legible, nothing overflowing. Fix: give the three buttons a min-width (about 56 px) or let the row wrap or shrink the label padding; recheck the same row on the other screens that use it.

**U-02 HIGH. Arcade play, Bell Tower and Lantern Catch, both sizes.** The in-game view has no key pair, no current chord/note label top right and no beat dots top left, and the top bar has no tempo (bpm) control. The other 9 games show key pair top right. Screenshots: arc_play_bend_390.png, arc_play_lamp_390.png (and 360), c_hud1.png. Rule: §6 "Every game shows its key pair and the current chord top right, beat dots top left, and a count-in". Fix: add beat dots and a top-right label (for these two note games the target note or "Half steps" / "Frets 0-3") using the same component as Kite Night; or write the exception into AGENTS.md. I did not verify that a count-in exists in these two; the bot started playing at once.

**U-03 MEDIUM. Beat dots collide with art.** Moonfall: dots sit on the moon sprite (top left). Fret Keep: dots over the cobweb. Night Drive tile preview on the home screen: the first dot lies on the "E" string label. Screenshots: c_hud1.png, arc_tilescroll_390.png. Fix: put the dots on a small dark pill or the HUD bar, as Kite Night and Cable Line seem to do.

**U-04 MEDIUM. Top-right caption is small on busy backgrounds.** "Minor pentatonic, Box 1" (Night Drive, Fret Keep) and "The Gate · Minor pentatonic" (Moonfall) are drawn in the canvas at what looks like about 10 px (estimated from the screenshot, not measured, since it is canvas text) and sit on candles or brick with only the key pair line in green above. Screenshots: c_hud1.png, arc_play_road_390.png. Rule: §6 legible with an outline. Fix: raise to 12 px minimum and add a dark backing.

**U-05 MEDIUM. Resting borders are green on menu cards.** Journey card (Chord Blaster, Night Drive, Neon Gallery, Fret Keep) and the Surprise me card (Chord Blaster, Moonfall, Fret Keep) have a green outline while the key colour is G (green). Other menus (Bell Tower, Lantern Catch, Kite Night, Star Chimes, Rooftop Runner, Cable Line) have no outline on Journey and a yellow outline on Surprise me. Screenshots: m_menus_390.png, m_menus_360.png. Rule: §6 "Resting UI borders stay dark so a green key colour is never mistaken for good". Fix: one neutral border for Journey, one for Surprise me, across all games.

**U-06 MEDIUM. Menus are structured differently per game.** Chord Blaster and Moonfall fold options into a collapsed "Choose everything yourself" and show "My guitar / Tap, no mic" above it; Night Drive, Fret Keep, Neon Gallery, Rooftop Runner, Cable Line show an "OR PLAY FREELY" block with key pair or box buttons visible; the four simple games show a short "Or play freely" with nothing to pick. The Play with row sits before Where on the neck in some and under Free play in others. Screenshots: m_menus_390.png, c_more.png. Fix: one template: Journey, Surprise me, Play with, then one collapsed "Choose everything yourself".

**U-07 MEDIUM. Start button names all differ.** Start (6 games), Blast (Chord Blaster), Drive, Enter the keep, Step up to the booth, "Enter The Gate" (Moonfall; stray capital T), Continue (Fret Keep). Free play is also "Practice, no rush" in Chord Blaster. Screenshots: m_menus_390.png. Fix: one verb on the main button ("Play", or keep flavour but fix the capital "The" and keep it the same length); use Free play everywhere.

**U-08 MEDIUM. Scale-game menu intros are long.** Neon Gallery's description is about 9 lines at 360 and its Journey paragraph about 6; Night Drive and Fret Keep similar. The choices (Surprise me, Play with, pattern) fall below the fold behind the sticky Start bar, and "Play with" is half hidden at first sight. Screenshots: m_menus_360.png (Neon Gallery, Night Drive). Rule: §6 plain words, UI at most a third. Fix: cut each intro to about 2 lines; move the long rules into a "How it works" details.

**U-09 MEDIUM. Theory cards: topic chips do not change the card.** After tapping "Scales" the heading stays "Finding notes on the neck" and then "Neck notes, level 1 / Name this note"; the Scales chip only gets a thin outline, the same white chips as the active top tab. DOM showed aria-pressed true on all five chips before the click. Either the chips are not selectors or they are broken; the label says they select. Screenshots: cards_q1_390.png, c_cards.png. Fix: if chips select a track, load it and show a clear selected state; if they only show progress, make them non-buttons.

**U-10 MEDIUM (low on live). External fonts.** guide/index.html and cards/index.html load fonts from fonts.googleapis.com (Pixelify Sans, Nunito Sans, Jost). Blocked in this sandbox, which logged a failed request and console error on both pages at both sizes, and fell back to a default font. The cards page also looks like a different product (blue background, Jost, white cards) from the dark pixel look of hub, arcade and Hollowstring. Rule: §4 "No CDN fonts or scripts that the mic page depends on" (these two are not mic pages, so partial). Fix: bundle fonts from src/shared like the other apps; decide whether the cards page should adopt the arcade palette.

**U-11 MEDIUM. No way back to the hub.** Link audit of every page: arcade links only to Hollowstring; guide only to its own anchors; cards only to its own tabs; Hollowstring has none. Fix: a small "Hub" link in each page header.

**U-12 LOW. Wording drift.** Hub says Hollowstring is "A JRPG ... chord progressions as combos"; the arcade home says "The chord RPG". Hub title "Guitar games", arcade "Guitar arcade". Hub buttons: Play / Field guide / Play / Open the cards. Hub links are absolute https://mposey82.github.io/... so a local copy sends you to the live site. Screenshots: hub_full_390.png, arc_home_390.png. Also AGENTS.md says "10 games"; GAMES has 11 and the hub says "Eleven games and a tuner" (fix AGENTS.md).

**U-13 LOW. Arcade Settings.** Select text is cut off ("First six: Em An", "Fret 3, low strin") at both sizes; labels like "Speed (Lantern, Bell, practice)" are cryptic and mix per-game options into the global list. Screenshot: arc_settings_390.png. Fix: shorter option text, full-width selects, group by game.

**U-14 LOW. Home first screen and missions.** At 390 the first screen is the Hollowstring banner and the large mic card; the 11 game tiles start well below (whole page is 8358 px tall by fullPage screenshot). The mission "Play Night Drive in 3s" is unclear (3 seconds? 3 rounds?). Screenshots: arc_home_390.png, c_home_full.png. Fix: spell out units ("Play Night Drive for 3 minutes").

**U-15 LOW. Theory cards reveal uses red for a plain reveal.** Tapping Show answer with no guess prints "Here is the answer." in red; red means a miss elsewhere. Screenshot: cards_reveal_360.png. Fix: neutral colour unless the player was wrong.

**U-16 LOW. Unlabelled "x2" and exit names.** The HUD shows "x2" (combo?) with no label; the in-game exit is "X", the menu exit is "Back", the end screen says "All games". Screenshots: m_play_390.png, arc_end_390.png. Fix: label the multiplier ("combo x2"), and use one word for leaving.

**U-17 LOW. Jargon on Moonfall's scale list.** "Major blues", "Harmonic minor", "Phrygian dominant", "Dorian" appear with no one-line plain description. Screenshot: arc_menuopenb_moon_390.png (last panel of c_more.png). Rule: §6 plain words. Fix: add a short subtitle per scale ("darker, Spanish sound").

## Checked and fine
- Hub at both sizes: no overflow, tap targets at least 40 px (measured), no text under 12 px.
- Arcade home, Settings, tuner (arc_tuner_390.png), cloud save, all 11 game menus at both sizes (including each details.more opened where present): no overflow, no button under 36 px high in menus (measured), sticky Start bar works.
- All 11 games played about 9 s each with the bot at both sizes: no errors, top bar inside the screen (no element past the right edge), HUD of 60 px; score/tempo/pause/exit buttons are placed identically in all games that have a tempo control. Rim on the bar is used for results (thin green line under the bar), no tick or cross marks seen. Chord Blaster, Night Drive, Kite Night, Star Chimes, Neon Gallery, Rooftop Runner and Cable Line show key pair top right and dots top left.
- Forced end screen (Lantern Catch): readable, Play again / All games.
- Hollowstring cover (Begin / Free play / Options / Guitar buttons) works by mouse and keyboard at 390 and 360; opening cutscene has Skip; town at 390 is clean; town UI panel is 26.7% of height at 390 and 32.7% at 360 (measured; the 360 value is close to the one-third limit); atlas screen opens and closes; battle chord panel buttons are 47x61 and 44x59 (fine).
- Guide: renders at both sizes, no overflow except the intended sideways chip row. Cards: top tabs and chips are 44 px high, Play, Explore and Progress screens render with no overflow.

## Not checked
- A real Hollowstring battle with its stage art, building interiors, the Hollowstring Menu and Options screens (I could only force a battle with an incomplete background, so its stage was blank and not judged).
- Real end screens after a played round for the 10 other games; Journey end screens and the mission result screens.
- Hearing-dependent text ("Hearing G") with a real guitar; the fake mic only produces a tone.
- Dark/contrast ratios were judged by eye, not computed.
- Moonfall boss/skeleton/bat phases and the tap-mode pad layouts of the other games.
- Guide beyond the first screens (46,505 px tall page); the guide key chip row has no entry for land 7 (it jumps land-6 to land-8): I did not check whether that is intended.
- Kanban page (out of scope).
