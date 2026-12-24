---
name: By Morning
description: An Indian station name board with the railway painted on it.
colors:
  board-yellow: "#ffcb05"
  lettering-black: "#14110a"
  signal-red: "#c8102e"
  signal-red-deep: "#8e0a1f"
  paint-white: "#ffffff"
  faint-station: "#b98f00"
  unrun-track: "#5a5443"
  hint-grey: "#5b5648"
typography:
  display:
    fontFamily: "Anek, sans-serif"
    fontSize: "clamp(3rem, min(8.4vw, 15svh), 8.5rem)"
    fontWeight: 800
    lineHeight: 0.86
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Anek, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 4.25rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.03em"
  lead:
    fontFamily: "Anek, sans-serif"
    fontSize: "clamp(1.375rem, 2.4vw, 2.25rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Anek, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1
  status:
    fontFamily: "Anek, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.35
  body:
    fontFamily: "Anek, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.5
  control:
    fontFamily: "Anek, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 800
    lineHeight: 1
  map-label:
    fontFamily: "Anek, sans-serif"
    fontSize: "16px"
    fontWeight: 800
rounded:
  control: "4px"
  panel: "6px"
  round: "50%"
spacing:
  xs: "6px"
  sm: "10px"
  md: "14px"
  lg: "24px"
  xl: "48px"
  page: "clamp(16px, 4vw, 56px)"
components:
  button-play:
    backgroundColor: "{colors.board-yellow}"
    textColor: "{colors.lettering-black}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "2px 14px 0"
    height: "46px"
  button-play-hover:
    backgroundColor: "{colors.paint-white}"
    textColor: "{colors.lettering-black}"
  button-panel-primary:
    backgroundColor: "{colors.lettering-black}"
    textColor: "{colors.paint-white}"
    rounded: "{rounded.control}"
    height: "46px"
  button-panel-secondary:
    backgroundColor: "{colors.paint-white}"
    textColor: "{colors.lettering-black}"
    rounded: "{rounded.control}"
    height: "46px"
  button-panel-hover:
    backgroundColor: "{colors.board-yellow}"
    textColor: "{colors.lettering-black}"
  select-desk:
    backgroundColor: "{colors.lettering-black}"
    textColor: "{colors.paint-white}"
    rounded: "{rounded.control}"
    padding: "0 6px"
    height: "46px"
  input-station:
    backgroundColor: "{colors.paint-white}"
    textColor: "{colors.lettering-black}"
    rounded: "{rounded.control}"
    width: "11.5em"
    height: "46px"
  station-panel:
    backgroundColor: "{colors.paint-white}"
    textColor: "{colors.lettering-black}"
    rounded: "{rounded.panel}"
    padding: "16px 18px"
    width: "min(400px, calc(100% - 32px))"
---

# Design System: By Morning

## Overview

**Creative North Star: "The Station Board"**

The whole page is an Indian station name board: flat signal yellow with black lettering. The field is the board, and the map is painted straight onto it in dots and lines. The chosen station's name is set as large as it would be on the platform. Controls sit on a solid black strip below, and words about the data follow on the same yellow.

It is flat, loud in one colour and plain in everything else. One family, two weights, no cards around content and no border or coast on the map: the stations make the country. The system refuses the dark glowing network map and the ticket-booking form.

**Key Characteristics:**
- Yellow is the ground, black is the ink, red means movement or keyboard focus.
- Anek Latin throughout, at 500 and 800 only.
- No shadows and no gradients used as decoration.
- The map is the first thing on screen; the words are second.

## Colors

A two-colour board, yellow and black, with a signal red kept for things that need the eye now.

### Primary
- **Board Yellow** (board-yellow): the page ground, the map field, the Play button, the filled part of the time slider and its thumb, text selection lettering.
- **Lettering Black** (lettering-black): all text, travelled rails, reached stations, the control strip, panel frames.

### Secondary
- **Signal Red** (signal-red): trains moving right now on the map, and the focus outline on the yellow and white surfaces.
- **Deep Red** (signal-red-deep): link hover.

### Neutral
- **Paint White** (paint-white): the station panel, the station input, text and control borders on the black strip, the halo under the chosen route and markers.
- **Faint Station** (faint-station): stations not yet reached.
- **Unrun Track** (unrun-track): the unfilled part of the time slider.
- **Hint Grey** (hint-grey): input placeholder.

### Named Rules
**The Red Is Live Rule.** Signal red marks a moving train or the keyboard's place. It is never a fill for buttons, headings or decoration.

**The Painted Map Rule.** Map marks use the same black, white and yellow as the type. A station's state is shown by shape and darkness: a faint square when unreached, a solid round dot when reached, sized by how many trains stop there.

## Typography

**Display and Body Font:** Anek Latin, loaded as `Anek` (self-hosted, OFL), with `sans-serif` as fallback.

**Character:** One family doing the board lettering and the small print alike. Hierarchy comes from size and the jump from 500 to 800.

### Hierarchy
- **Display** (800, fluid, 0.86, -0.035em, max 7.5ch): the station name. A name longer than nine characters drops to 0.66em.
- **Headline** (800, fluid, 0.95, balanced wrap): section headings below the fold. The closing section runs smaller, clamp(2rem, 3.6vw, 3rem).
- **Lead** (800, fluid, 1.1): the line above the station name, part of the same heading.
- **Title** (800, 1.75rem, 1): the station panel heading.
- **Status** (500, 1.25rem, 1.35, max 27ch): the sentence that says what the map shows.
- **Body** (500, 1.125rem, 1.5): explanations.
- **Control** (800, 1.0625rem, 1): buttons. Selects and the input use 500.
- **Map label** (800, 16px wide, 13px at 860px and below): station names on the canvas, each on a 90% yellow patch.

### Named Rules
**The Two Weights Rule.** Only 500 and 800 are loaded. Emphasis is 800; there is no italic and no in-between weight.

**The Steady Figures Rule.** The clock and arrival times use tabular numerals.

## Layout

The first screen is a full-height stage (100svh, between 600px and 1200px): a map view that takes the room, with the heading and status laid over its upper left, and the black control strip beneath. On wide views the map is fitted into the right 64% so it clears the words; on narrow views it fits below them.

Side padding is one fluid value (page) used by every band. Sections below the stage are padded clamp(56px, 8vw, 110px). Explanations run in three equal columns, the closing section in two (max 1120px), with 24px by 48px gaps. The arrival list flows in up to five columns of at least 190px.

- **1080px and below:** the control strip stacks, clock above controls.
- **860px and below:** stage is 100svh less 56px (min 560px), so the next section peeks; text columns become one; the station panel moves to the top of the map and the controls wrap.
- **Short landscape (540px tall and below):** the stage is exactly one screen, type shrinks, the panel sits at the left and the controls stay on one row.

## Elevation & Depth

No shadows anywhere. Depth is flat paint: the black strip against the yellow board, and the white station panel held off the map by a 4px black frame. On the canvas, legibility over lines comes from a white under-stroke (the chosen route) and a yellow patch (labels).

## Shapes

Small, nearly square corners: 4px on controls and the slider track, 6px on the station panel. Circles are kept for things on a line: stations, the origin marker, trains, the slider thumb. Borders are 2px on controls, 4px on the panel, 5px around the slider thumb. Rails are drawn with round caps and joins, and thinner the longer they take to reach (2.6, 1.8, 1.1, scaled with the map).

## Components

### Buttons
Solid and square-shouldered, at least 46px tall, 800 weight.
- **Play:** yellow fill and border on the black strip, min width 84px. Hover turns it white. The label swaps to Pause while running.
- **Panel primary** ("Leave from here"): black fill, white text. **Panel secondary** ("Close"): white fill, black 2px border. Both turn yellow on hover.
- **Arrival row:** an unframed, left-aligned text button, time in bold before the station. Hover inverts to black with yellow text.
- **Focus:** 3px outline, 3px offset; signal red, white on the black strip.

### Inputs and selects
- Selects are black with a 2px white border on the strip. Hours and days are native selects.
- The station input is white with black text, combined with a From/To select, with native datalist suggestions.
- There is no error styling: a station that is not found is answered in words in the status line.
- While the timetable loads the strip is inert; if it fails, the strip is hidden and the status says so.

### Time slider (signature)
An 8px track, yellow up to the current time and unrun-track after it, with a round yellow thumb ringed in black. 44px hit height. Its label reads as a sentence: "The time is 07:00, Saturday".

### Station panel
White, black 4px frame, pinned over the map. Title, then a scrolling list of legs (times in 800, train and places in 500), a note that the times are from 2016, then the two panel buttons.

### The board map (signature)
Faint station dots on yellow; black rails grow out from a white-centred, black-ringed origin marker; small red dots ride them while time runs; reached places turn solid and the big ones are named where there is room (up to 16 wide, 7 narrow). The chosen destination is a white disc with a black centre and its route is drawn black on white. Gaps of 70km or more in a record get no line.

### Motion
The one animation is time itself: about an hour of timetable each second, linear. It opens by running the first night and stopping at seven. With reduced motion the page shows the morning at once and Play jumps in two steps.

## Do's and Don'ts

### Do:
- **Do** keep the ground flat board yellow and paint directly on it.
- **Do** set the station name largest, in 800 with tight leading.
- **Do** say in words what the map shows, and keep the "2016 timetable" warning beside the map and in the station panel.
- **Do** keep touch targets at 44px or more and give every state a shape or a word, not colour alone.

### Don't:
- **Don't** turn it into a dark glowing network map or a ticket-booking form.
- **Don't** add shadows, glows or gradient decoration.
- **Don't** draw a border or coastline; the stations are the map.
- **Don't** use signal red for anything but movement and focus, or add a weight beyond 500 and 800.
