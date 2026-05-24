# Dice Roller Behavior Spec

## Core rolling
- User can roll d4, d6, d8, d10, d12, d20, and d100.
- User can add a modifier from -20 to +20.
- Result displays total, individual dice values, and modifier.

## Custom formula input
Supported:
- 1d20
- 2d6+3
- 4d8-1
- d20

Invalid examples:
- abc
- 2dd6
- 0d20
- 100d100

Show an inline error for invalid formulas.

## Advantage / disadvantage
- Only applies to d20 rolls.
- Advantage rolls two d20s and uses the higher value.
- Disadvantage rolls two d20s and uses the lower value.
- Display both dice values and indicate which one was used.

## Roll history
- Save last 20 rolls.
- Persist history in localStorage.
- User can clear history.

## Accessibility
- All dice buttons must be keyboard accessible.
- Enter key submits custom formula.
- Buttons need aria-labels.