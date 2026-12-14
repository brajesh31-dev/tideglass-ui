# Material and motion notes

Every layer is drawn in original inline SVG, with no bundled external assets or runtime libraries. Visible state and native controls work without motion.

| Instrument | Foreground, body and underlay | The motion is driven by |
|---|---|---|
| Current | Machined aluminium face, slotted gate, clipped channel and two etched waterlines | Checked state raises the gate, raises the downstream level, and kicks the surface while the mechanism settles. |
| Depth | Sea strata, launch rail, double-stroked cable, compact towed probe and dashed depth sightline | Native range input pulls a damped winch. Cable slack and probe tilt respond to transport speed. |
| Sonar | Layered shoreline, layered sweep and fixed contacts over a distance grid | Pointer or keyboard sets the heading. Holding raises the pulse strength. Contacts in the beam and within range return in distance order. |
| Buoys | Three weighted floats, independent dashed moorings, overlapping swells and sediment shelf | The selected zone moves the water field. Moorings and float pitch react to the damped displacement. |
| Trench | Telescoping steel leaves, inset tracks and a stationary rock cutaway | Native disclosure moves the two leaves apart. They reveal the strata instead of replacing the content. |
| Survey | Framed volume trough with silt, undercurrent, foam and a calibrated exterior scale | Measured progress moves the liquid front; changes bend the crest and undertow until they settle. |

The shared spring uses bounded substeps and stops requesting animation frames when settled or removed. It snaps to the actual state under reduced motion. Artwork is decorative in the accessibility tree. Numbers and metadata in the gallery are illustrative; no geospatial or navigation claims are made.
