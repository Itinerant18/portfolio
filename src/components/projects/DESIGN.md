---
name: Projects pane
description: A curved project gallery and matching grid inside the portfolio editor.
colors:
  stage: "#0c0e15"
  text: "#f4f5fc"
  muted: "#b6b9c9"
typography:
  display: { fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(30px, min(6.4cqw, 7.8cqh), 68px)", fontWeight: 600, lineHeight: 1.08, letterSpacing: "-0.04em" }
  body: { fontFamily: "var(--font-geist-sans), sans-serif", fontSize: "14px", fontWeight: 400, lineHeight: 1.45 }
  label: { fontFamily: "DM Mono, monospace", fontSize: "clamp(11px, 1.35cqw, 13px)", fontWeight: 400, lineHeight: 1.3 }
rounded:
  tag: "5px"
  link: "9px"
  cover: "13px"
spacing:
  gutter: "clamp(18px, 3.6cqw, 54px)"
  controls: "10px"
components:
  gallery: { backgroundColor: "{colors.stage}", textColor: "{colors.text}", typography: "{typography.body}" }
  project-name: { typography: "{typography.display}" }
  filter: { height: "34px", rounded: "24px" }
  arrow: { size: "42px", rounded: "50%" }
  stack-tag: { typography: "{typography.label}", rounded: "{rounded.tag}", padding: "5px 9px" }
  project-link: { rounded: "{rounded.link}" }
  grid-cover: { rounded: "{rounded.cover}" }
---

# Projects pane

## Overview

**Curved gallery**

One bright cover sits at the center of a curved strip. The edges of adjacent covers show where to go next. The caption and position counter follow the active project.

## Colors

**The project palette rule.** Use the first color in each project's `palette` for the selected filter, focus outline, current tick and first link. The second color tints the dark backdrop and inspector.

## Typography

Space Grotesk sets the project name and headings. Geist Sans carries descriptions and controls. DM Mono distinguishes the stack and the two-digit position counter.

## Layout

Measure the editor pane. Place filters above the artwork and the caption below it. At heights up to 410px, move the caption beside the artwork. The inspector sits on the right, or below the cover in panes up to 739px wide and taller than 410px.

## Elevation & Depth

The Three.js strip bends as it moves. Selecting a cover straightens it, fades its neighbors and reframes it in the space beside or above the inspector. A blurred background and soft shadow separate the inspector from the artwork.

## Components

- **Gallery.** Scroll, drag, swipe or use the left and right arrows. Select a cover or its title to open details. With the gallery focused, Enter opens the active project and Escape closes it.
- **Inspector.** The description scrolls between the close control and available links. Show Live Demo and GitHub only when their URLs exist. Return focus to the project on close.
- **Grid.** Keep the same filters and 16:10 covers. Use the grid for reduced motion, unavailable WebGL, heights below 300px or widths below 520px at heights up to 410px. Include the cover inside the grid's inspector.
