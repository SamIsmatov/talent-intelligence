# W3-design: is it one design?
Read `docs/tasks/W3-common.md`. Scope: all of `src/components` (not `ui`) and `src/features`.
Look for: the same thing built two ways; a page that works around a shared component; duplicate helpers or constants; tones that break the table in DESIGN_RULES; hard-coded widths that overflow at 360px, 768px or 1101px wide;
wrong `fit:` grid (a child that cannot shrink, two nested scroll areas); unused files, exports or props (check each with a search); components over their size limit; anything the rule checker should catch but does not.
