# Design Ideas for G1 Robot Architecture Explorer

<response>
<text>
**Design Movement:** Industrial Cyberpunk / Technical Blueprint
**Core Principles:**
- Dark, high-contrast interface evoking embedded systems and terminal dashboards
- Monospaced type for data, sans-serif for labels — strict typographic hierarchy
- Neon accent colors (cyan/amber) on deep charcoal backgrounds
- Everything feels like it was designed by an engineer, not a marketer

**Color Philosophy:** Deep charcoal (#0d1117) base, electric cyan (#00e5ff) for active/highlight, amber (#ffb300) for warnings/safety, muted slate for secondary text. Evokes NVIDIA Jetson debug consoles and ROS2 rqt dashboards.

**Layout Paradigm:** Left sidebar for layer navigation, main canvas for the interactive diagram, right panel for component detail. Asymmetric, information-dense.

**Signature Elements:**
- Animated data-flow lines (dashed, pulsing) between nodes
- "Terminal-style" code blocks for code snippets
- Latency bars rendered as horizontal progress bars with ms labels

**Interaction Philosophy:** Clicking a node highlights its connections and opens a detail panel. Hovering shows a tooltip with the technology name and purpose.

**Animation:** Nodes pulse on hover; data-flow lines animate in direction of data travel; panel slides in from right on node click.

**Typography System:** JetBrains Mono for code/data, Space Grotesk for headings, Inter for body text.
</text>
<probability>0.07</probability>
</response>

<response>
<text>
**Design Movement:** Clean Technical Documentation / Engineering Whitepaper
**Core Principles:**
- Light, airy, high-information-density layout
- Strong typographic hierarchy with a clear reading flow
- Color used sparingly — only to encode meaning (layer type, data flow direction)
- Feels like a well-designed IEEE paper brought to life

**Color Philosophy:** Off-white (#f8f9fa) background, deep navy (#1a2332) for text, layer-coded accent colors (teal for AI, orange for ROS2, blue for hardware). Professional and readable.

**Layout Paradigm:** Single-page scroll with sticky section headers. Diagram at top, then latency table, then code snippets. Linear narrative flow.

**Signature Elements:**
- Color-coded layer legend
- Annotated arrows on the diagram
- Side-by-side code + explanation panels

**Interaction Philosophy:** Hover on diagram nodes to highlight the relevant section in the explanation below. Smooth scroll anchoring.

**Animation:** Subtle fade-in on scroll; diagram nodes highlight on hover with a soft glow.

**Typography System:** IBM Plex Sans for UI, IBM Plex Mono for code.
</text>
<probability>0.06</probability>
</response>

<response>
<text>
**Design Movement:** Brutalist Technical / Raw Engineering Aesthetic
**Core Principles:**
- Bold, unapologetic layout with strong grid lines
- No decorative elements — every pixel serves a function
- High information density without clutter
- Feels like something a senior robotics engineer would build for themselves

**Color Philosophy:** Near-black (#111) background, pure white text, a single accent color (electric green #39ff14) for interactive elements. Stark and memorable.

**Layout Paradigm:** Full-width horizontal layers stacked vertically, each representing an architecture layer. No sidebar — everything inline.

**Signature Elements:**
- Thick border dividers between sections
- Monospaced everything
- ASCII-art style node connections

**Interaction Philosophy:** Click to expand/collapse each layer. No animations — instant state changes.

**Animation:** None intentional — fast, snappy transitions only.

**Typography System:** Space Mono for everything.
</text>
<probability>0.05</probability>
</response>

**Chosen Design:** Industrial Cyberpunk / Technical Blueprint (Response 1) — dark theme, electric cyan + amber accents, animated data-flow, JetBrains Mono + Space Grotesk typography. This is the most visually distinctive and memorable for a robotics company evaluating interns.
