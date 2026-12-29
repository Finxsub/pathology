# Graph Report - pathology  (2026-12-29)

## Corpus Check
- 31 files · ~60,982 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: .woff2 3, (none) 2)

## Summary
- 172 nodes · 312 edges · 14 communities (12 shown, 2 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5593ab3f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.js
- quiz.js
- slide
- icon
- Pathscope · production handoff
- offline.py
- smoke.py
- renderStudy
- Pathscope · IBMS I Pathology theory and M1 practicals
- publish.sh
- icon
- publish-offline.sh
- theory.js
- openViewer

## God Nodes (most connected - your core abstractions)
1. `icon()` - 16 edges
2. `renderStudy()` - 16 edges
3. `bookmarks()` - 12 edges
4. `openViewer()` - 12 edges
5. `click()` - 11 edges
6. `atlas()` - 10 edges
7. `slide()` - 9 edges
8. `small()` - 8 edges
9. `route()` - 8 edges
10. `next()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `load()` --indirect_call--> `mediaUrl()`  [INFERRED]
  site/app.js → site/app.js  _Bridges community 2 → community 0_
- `load()` --indirect_call--> `icon()`  [INFERRED]
  site/app.js → site/app.js  _Bridges community 10 → community 0_
- `groupBlock()` --indirect_call--> `card()`  [INFERRED]
  site/app.js → site/app.js  _Bridges community 10 → community 3_
- `renderStudy()` --indirect_call--> `slide()`  [INFERRED]
  site/app.js → site/app.js  _Bridges community 2 → community 7_
- `studySection()` --calls--> `escapeHtml()`  [EXTRACTED]
  site/app.js → site/app.js  _Bridges community 2 → community 10_

## Import Cycles
- None detected.

## Communities (14 total, 2 thin omitted)

### Community 0 - "app.js"
Cohesion: 0.18
Nodes (15): aliases, app, current, groups, indices, load(), lookalikes, modal (+7 more)

### Community 1 - "quiz.js"
Cohesion: 0.19
Nodes (25): advanceBtn(), answerOptions(), casePrompt(), choose(), click(), deck(), distractors(), entries() (+17 more)

### Community 2 - "slide"
Cohesion: 0.33
Nodes (9): escapeHtml(), list(), mediaUrl(), pageControls(), photo(), pinInfo(), showPin(), slide() (+1 more)

### Community 3 - "icon"
Cohesion: 0.33
Nodes (11): atlas(), bookmarks(), find(), groupBlock(), heading(), link(), pairKey(), practice() (+3 more)

### Community 4 - "Pathscope · production handoff"
Cohesion: 0.07
Nodes (23): Comparison with external study material, Course coverage and exam evidence, Practical questions and priority, Theory illustrations, What the four practical uploads establish, Written Pathology · Group D, Maintenance, Supplemental pathology media (+15 more)

### Community 5 - "offline.py"
Cohesion: 0.10
Nodes (4): read(), data_uri(), encode(), literal()

### Community 6 - "smoke.py"
Cohesion: 0.32
Nodes (3): act(), click(), q()

### Community 7 - "renderStudy"
Cohesion: 0.40
Nodes (5): button(), renderStudy(), stepPhoto(), tab(), tabs()

### Community 8 - "Pathscope · IBMS I Pathology theory and M1 practicals"
Cohesion: 0.25
Nodes (8): Coverage, Development, Editing slides, Graphify, Handoff for a new maintainer, Pathscope · IBMS I Pathology theory and M1 practicals, Study workflow, Verification and publication

### Community 10 - "icon"
Cohesion: 0.31
Nodes (9): card(), icon(), navbar(), search(), update(), showDialog(), side(), small() (+1 more)

### Community 12 - "theory.js"
Cohesion: 0.43
Nodes (5): blocks, figureMarkup(), paperChart(), questionDrawer(), renderTheory()

### Community 13 - "openViewer"
Cohesion: 0.24
Nodes (8): landmarks(), openNotes(), openViewer(), draw(), focus(), resize(), scale(), zoom()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Pathscope · IBMS I Pathology theory and M1 practicals` connect `Pathscope · IBMS I Pathology theory and M1 practicals` to `Pathscope · production handoff`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `Pathscope · production handoff` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Should `offline.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10256410256410256 - nodes in this community are weakly interconnected._