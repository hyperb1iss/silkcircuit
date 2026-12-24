# Accessibility

SilkCircuit is designed with accessibility as a core principle.

## WCAG AA Compliance

Contrast is measured rather than asserted. The test suite computes every ratio from the WCAG formula and fails if any pair falls under its bar, and `:checkhealth silkcircuit` repeats the text check for whichever variant you are running.

| Criterion          | Requirement   | SilkCircuit                                                                                                                                                      |
| ------------------ | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Normal text        | 4.5:1 minimum | Gated for syntax and interface text on the page, floats, the cursorline, selections and diffs, for labels on a filled color, and for terminal colors on the page |
| Large text (18pt+) | 3:1 minimum   | Covered by the stricter 4.5:1 text bar                                                                                                                           |
| UI elements        | 3:1 minimum   | Gated for borders, gutters and focus rings                                                                                                                       |
| Dividers           | None in WCAG  | Kept between 1.25:1 and 3:1 on the page, floats and the cursorline                                                                                               |
| Graphics           | 3:1 minimum   | A design target, not machine-checked                                                                                                                             |

`:checkhealth silkcircuit` runs the narrower version of the text check, measuring each distinct text color against the active variant's own background. On neon it reports 19 colors checked and no issues.

### Selections, Diffs and Dividers

Selection, word highlight and diff backgrounds slide in under syntax that is already on the line, so every syntax color has to clear 4.5:1 on them too. That caps how light they can be: about as light as a float, or about as deep as one on Dawn. With no lightness left to spend, they stand out by saturation and hue. Selections are indigo on the dark variants and aqua on Dawn. Added, changed and removed lines are green, blue and red, with magenta or pink behind the text that changed.

Some editors stack these, for example a changed word on a changed line. Each layer is one of the same readable surfaces, so the stack stays readable, and the test suite measures the stacks VS Code draws.

A divider is a line, not text, so it has a range instead of a minimum. Under 1.25:1 it disappears, and at 3:1 it starts to compete with borders and text.

One color sits below the text bar on purpose. `gray_muted` marks things meant to be skipped, such as ignored files in lsd and invisible characters in bat, and measures between 2.43:1 and 3.03:1 on the page.

## Variant Accessibility

Each variant is optimized for different conditions:

### Neon

Full WCAG AA compliance with standard dark-theme contrast.

### Vibrant

Fully saturated accents on a deeper background. More saturation does not mean more contrast, but every color still meets AA.

### Soft

Optimized for extended use. Reduces eye strain while maintaining readability.

### Glow

Maximum contrast with pure neon on ultra-dark backgrounds. Ideal for:

- Low-light environments
- OLED displays
- Users who prefer high contrast

### Dawn

Light theme optimized for:

- Bright environments
- Daytime work
- Users who prefer light themes
- Outdoor laptop use

## Testing Tools

### Neovim

```vim
:SilkCircuitContrast
```

Measures every text color against the active variant's background and reports anything under 4.5:1.

### Web

```bash
# Install axe-core CLI
npm install -g @axe-core/cli

# Test your implementation
axe http://localhost:3000 --tags wcag2a,wcag2aa
```

### Manual Testing

| Tool                                                                                      | Purpose                        |
| ----------------------------------------------------------------------------------------- | ------------------------------ |
| [Contrast Checker](https://webaim.org/resources/contrastchecker/)                         | Verify specific color pairs    |
| [Colorblind Simulator](https://www.color-blindness.com/coblis-color-blindness-simulator/) | Test color blindness scenarios |
| Screen reader                                                                             | Verify content accessibility   |

## Keyboard Navigation

All SilkCircuit implementations should support:

- **Focus indicators**: Cyan glow (`#80ffea`) clearly shows focus state, or purple (`#7e2bd5`) on Dawn
- **Tab order**: Logical flow through interactive elements
- **Skip links**: Available for screen reader users
- **No keyboard traps**: Users can always navigate away

### Focus Indicator Style

```css
/* On Dawn, use var(--sc-purple) */
.sc-focusable:focus {
  outline: none;
  box-shadow: 0 0 0 2px var(--sc-cyan);
}

.sc-focusable:focus-visible {
  box-shadow:
    0 0 0 2px var(--sc-cyan),
    0 0 8px var(--sc-cyan);
}
```

## Screen Reader Support

### Requirements

- Semantic HTML structure
- Proper ARIA labels and roles
- Alternative text for meaningful graphics
- Color never conveys information alone

### Color Blindness Considerations

SilkCircuit uses shapes and patterns alongside color:

| Indicator  | Color  | Additional Cue           |
| ---------- | ------ | ------------------------ |
| Error      | Red    | Warning icon, text label |
| Success    | Green  | Checkmark, text label    |
| Warning    | Yellow | Caution icon, text label |
| Git add    | Green  | `+` prefix               |
| Git delete | Red    | `-` prefix               |

## Motion Sensitivity

For users with vestibular disorders:

```css
@media (prefers-reduced-motion: reduce) {
  .sc-animated {
    animation: none;
    transition: none;
  }
}
```

Add this rule wherever you use SilkCircuit animations. The style guide snippets leave it out.

## Checklist

### Development

- [ ] All text meets 4.5:1 contrast ratio
- [ ] Interactive elements have 3:1 contrast
- [ ] Focus indicators are clearly visible
- [ ] Keyboard navigation works throughout
- [ ] Color is not the only indicator of meaning

### Testing

- [ ] Run `:SilkCircuitContrast` in Neovim
- [ ] Test with keyboard-only navigation
- [ ] Verify with screen reader
- [ ] Check reduced motion preference
- [ ] Test in all five variants

## Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
- [Inclusive Components](https://inclusive-components.design/)
- [A11y Project](https://www.a11yproject.com/)
