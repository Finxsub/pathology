# Graph Report - pathology  (2026-12-28)

## Corpus Check
- 24 files · ~27,289 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: .woff2 3, (none) 2)

## Summary
- 140 nodes · 263 edges · 12 communities (10 shown, 2 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f24434d5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.js
- quiz.js
- icon
- renderStudy
- README.md
- offline.py
- smoke.py
- renderStudy
- Pathscope · M1 practicals
- publish.sh
- route
- publish-offline.sh

## God Nodes (most connected - your core abstractions)
1. `icon()` - 16 edges
2. `renderStudy()` - 16 edges
3. `bookmarks()` - 12 edges
4. `atlas()` - 10 edges
5. `slide()` - 9 edges
6. `small()` - 9 edges
7. `click()` - 8 edges
8. `route()` - 8 edges
9. `setup()` - 7 edges
10. `escapeHtml()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `load()` --indirect_call--> `icon()`  [INFERRED]
  site/app.js → site/app.js  _Bridges community 10 → community 3_
- `load()` --indirect_call--> `mediaUrl()`  [INFERRED]
  site/app.js → site/app.js  _Bridges community 10 → community 2_
- `groupBlock()` --indirect_call--> `card()`  [INFERRED]
  site/app.js → site/app.js  _Bridges community 2 → community 3_
- `renderStudy()` --indirect_call--> `slide()`  [INFERRED]
  site/app.js → site/app.js  _Bridges community 2 → community 7_
- `photo()` --calls--> `escapeHtml()`  [EXTRACTED]
  site/app.js → site/app.js  _Bridges community 0 → community 2_

## Import Cycles
- None detected.

## Communities (12 total, 2 thin omitted)

### Community 0 - "app.js"
Cohesion: 0.18
Nodes (12): aliases, app, current, escapeHtml(), groups, indices, list(), lookalikes (+4 more)

### Community 1 - "quiz.js"
Cohesion: 0.25
Nodes (17): advanceBtn(), choose(), click(), deck(), distractors(), entries(), matches(), next() (+9 more)

### Community 2 - "icon"
Cohesion: 0.30
Nodes (12): card(), mediaUrl(), pageControls(), photo(), pinInfo(), search(), update(), showDialog() (+4 more)

### Community 3 - "renderStudy"
Cohesion: 0.38
Nodes (10): atlas(), bookmarks(), groupBlock(), heading(), icon(), link(), pairKey(), practice() (+2 more)

### Community 4 - "README.md"
Cohesion: 0.09
Nodes (17): Comparison with external study material, Course coverage and exam evidence, Practice questions and priority, What the four uploads establish, Maintenance, Supplemental pathology media, Check these points before revising, Coverage and limits (+9 more)

### Community 5 - "offline.py"
Cohesion: 0.11
Nodes (4): read(), data_uri(), encode(), literal()

### Community 6 - "smoke.py"
Cohesion: 0.28
Nodes (3): act(), click(), q()

### Community 7 - "renderStudy"
Cohesion: 0.28
Nodes (9): button(), notify(), renderStudy(), saved(), stepPhoto(), tab(), tabs(), toggleSave() (+1 more)

### Community 8 - "Pathscope · M1 practicals"
Cohesion: 0.25
Nodes (8): Coverage, Development, Editing slides, Graphify, Handoff for a new maintainer, Pathscope · M1 practicals, Study workflow, Verification and publication

### Community 10 - "route"
Cohesion: 0.33
Nodes (7): find(), load(), navbar(), related(), route(), saveResult(), shuffle()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Pathscope · M1 practicals` connect `Pathscope · M1 practicals` to `README.md`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `README.md` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `offline.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1076923076923077 - nodes in this community are weakly interconnected._