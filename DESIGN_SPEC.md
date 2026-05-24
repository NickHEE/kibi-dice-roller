# Dice Roller Design Spec

## Tech target
- React + Vite + TypeScript
- Tailwind CSS
- desktop-first responsive layout

## Visual style
use minamilistic placeholders for buttons and interactable elements. Design in a way that it will be easy to replace placeholder with image and other art assets down the line

## Layout
Desktop:
- Main app max width: 1920px
- Use this as a reference for the layout: design_reference\Home.svg
- Left side: dice controls for adding or removing dice, selected dice preset (A dice preset is just a named combination of dice. Example: "Eldritch Blast" - 4d8) , a button to reset all dice number back to defualt
- Right side: current roll result, the formular of how the result is calculated will be on the top. On the upper right there is a dropdown menu that let user selest which formular to use (such as option for sum of all dice, drop lowest roll, etc). 
- Right side, tab on top 1: a ui element that will drop down from top covering the result area. It will show the saved combinations of dice and functions like to load, save or update those saved sets. (design_reference\Home_Menu Down.svg)

## Components
### DiceButton
States:
- default
- hover
- active/pressed
- disabled

### RollResultCard
Shows:
- total result
- dice formula
- individual rolls
- modifier
- advantage/disadvantage label when relevant

### RollHistoryItem
Shows:
- formula
- result