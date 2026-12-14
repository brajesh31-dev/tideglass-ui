# Accessibility

- Use Tab to reach each control, Space or Enter for buttons and disclosure, and native range arrow keys to adjust depth.
- Buoy tabs use roving focus: Left/Right cycle, Home/End jump to the first/last tab. Tab then reaches the selected panel.
- Current state is available as ARIA switch state, depth as a name and meters, and gauge progress as numeric values. The demo additionally announces sample coverage after activation.
- Sonar activation announces a count. Visual rings are decorative and are not required to understand the result.
- The OS reduced-motion preference disables all component animations and transitions without hiding state. Design information never depends on color alone.
- This is a tested starting point, not an accessibility certification. Integrators should check foreground/background contrast after theme overrides and review the controls in the actual surrounding layout with their target assistive technologies.
