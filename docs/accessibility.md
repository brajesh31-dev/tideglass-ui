# Accessibility

- Use Tab to reach each control, Space or Enter for buttons and disclosure, and native range arrow keys to adjust depth.
- Buoy tabs use roving focus: Left/Right cycle, Home/End jump to the first/last tab. Tab then reaches the selected panel.
- Current state is available as ARIA switch state, depth as a name and meters, and gauge progress as numeric values. The demo additionally announces sample coverage after activation.
- Sonar announces ping count, selected bearing, power, and return count. On its focused trigger, Left/Right steer, Home resets aim, and Enter or Space fires a full-power pulse. The visual wavefront is decorative; with reduced motion, the return markers appear without movement.
- The OS reduced-motion preference disables animations and transitions, and snaps each damped instrument to its useful final state. Design information never depends on color alone.
- This is a tested starting point, not an accessibility certification. Integrators should check foreground/background contrast after theme overrides and review the controls in the actual surrounding layout with their target assistive technologies.

## Integration checks

- Move the Depth control with Arrow/Home/End and compare the rendered meters with the value exposed by the range.
- In Buoy Tabs, move across all three tabs, then Tab into the selected panel. Check that hidden panels are not reachable through the keyboard.
- Focus the Sonar trigger, aim with Left/Right, center with Home, and fire with Space. Repeat with reduced motion: there should still be a text result and return markers, without a traveling wavefront.
- Open and close Trench Notes using the summary. With reduced motion on, repeat to confirm the same content stays available.
