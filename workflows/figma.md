# Figma workflow

8.4. Always use Figma Auto Layout for screens, sections, components and their contents. Use nested Auto Layout frames, padding, gaps, alignment and appropriate Hug, Fill or Fixed sizing so the layout holds up when text or frame sizes change. Never manually position layers with x/y coordinates or turn on “Ignore auto layout” (absolute positioning) unless that specific element genuinely needs to float, Auto Layout causes a concrete layout problem, or there is no efficient way to achieve the result with Auto Layout. Keep all other elements in Auto Layout.

10.1. Use the deliverable and tools requested by the user. For a new Figma design, create a file in the user-authorized workspace or team; never assume another person’s workspace or account. Frames in Figma must be editable layers, not raster screenshots. For code-first work, design and build in the project itself; Figma is not required.

10.1a. When iterating in Figma, make changes and replacements directly on the original frames. Don't make new v2 frames or copies unless the user asks for them.

10.13. Before showing a Figma design, when the necessary Figma tool is available, run the automatic checker: paste `checks/figma-check.js` as the code of one `use_figma` call on the project's Figma file (set `PAGE` at the top if needed, and set `CHECK_SLIDES` to true only when presentation slides are requested). It is read-only and prints PASS or FAIL for each measurable rule. Summarize failures and exceptions; provide full output if requested. Review the result, explain any genuine exception or unavailable check, and fix actionable FAIL results and run it again. For it to work, name the prompt bar frame "Prompt bar", its send button "Send", the sidebar "Sidebar", and slides "Slide / <screen>". The checker can't judge hierarchy, taste or the references, so the checklist below still applies.

Test resizing and text changes. Capture final frames from Figma itself and inspect at full resolution.