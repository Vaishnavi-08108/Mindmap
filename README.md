# MindMap — Your Digital Second Brain

DSA mini project: a browser-local knowledge management application that stores notes and connects them by shared tags. Open the knowledge graph to explore linked concepts or use BFS to find the shortest connection path.

## Run locally
No installation or API key is required. Open `dist/index.html` in a modern browser, or serve the directory for consistent browser storage behavior:
```sh
cd dist
python -m http.server 8000
```
Then open http://localhost:8000.

## Architecture

User → HTML/CSS presentation and Canvas graph → JavaScript application logic → custom DSA engine → browser LocalStorage (JSON).

| File | Responsibility |
|---|---|
| dist/index.html | Layout and accessible controls |
| dist/style.css | Responsive dark lavender UI |
| dist/app.js | UI, CRUD, Canvas graph rendering, and persistence |
| dist/dsa.js | Custom hash table, stack, queue, linked adjacency-list graph, BFS/DFS, state management |
| dist/sample.js | 18 illustrative notes |
| test.cjs | Functional DSA tests (run `node test.cjs`) |

## DSA design
- **Array** stores note records; finding a note by ID is O(V).
- **Separate-chaining hash table** indexes words and tags. Exact lookup is average O(1) at low load factor (plus returned IDs), worst-case O(K). Prefix searches scan indexed keys. The index is rebuilt after mutations.
- **Undirected graph** stores vertices and linked adjacency lists. Shared normalized tags generate links; duplicate edges are suppressed. Manual links are also supported.
- **BFS** uses an array queue with a moving front pointer for shortest paths in an unweighted graph. Time O(V+E).
- **DFS** uses a stack to compute connected components. Time O(V+E).
- **Undo/redo** stores complete snapshots in two custom stacks; push/pop is amortized O(1), but copying and rebuilding graph/index adds cost.
- **LocalStorage** saves notes and manual edges. Automatic links and indexes are reconstructed on load. Undo/redo history is session-local.

## Demo
1. Add a note with the tag `lifo`; see it connect to Stacks and Undo Operations.
2. Search `lifo` to see the hash-based results.
3. Select two notes in Connection Explorer and Find path.
4. Delete a note, Undo and Redo to illustrate stack operations.
5. Open DSA lab to see live adjacency lists, a hash bucket, stacks, BFS order and DFS components.
6. Reload to verify saved notes.

Implementation is JavaScript, not C. No server, cloud synchronization or authentication is included. Graph rendering is custom Canvas rather than an external graph library, so the app is dependency-free. Sample notes are editable.

## Version 2: Interactive 2D learning workspace
- Overview is now the default home view with clickable metrics, subject bars, tag filters, connection health and review progress.
- How it works gives a four-step walkthrough and a shared-tag example.
- Knowledge islands visualizes connected components, including isolated notes.
- Study deck turns each note into a flashcard. A custom binary max-heap ranks remaining cards using a heuristic: 100 for new notes, 200 + capped age bonus for notes needing practice, and 10 + capped age bonus for other reviewed notes. Heap push/pop O(log n); peek O(1). Review records persist separately in browser LocalStorage. This is not an AI or scientifically validated spaced-repetition scheduler.
- Live DSA Lab supports stepping through the BFS queue and exact hash lookup including bucket chains.
- The graph uses solid geometric node shapes, shows shared tags behind each edge, supports manual unlinking, and retains drag/zoom and BFS shortest path.
- Export/Import JSON backup covers notes and manual links, not session stacks or study progress. Import requires confirmation and can be undone during the session.
- All data remains browser-local. No authentication or cloud sync.

## Version 3: Visual knowledge and learning
- **35 visual topics:** 25 DSA plus Java, OS, DBMS, project and personal notes. Each includes a topic-specific diagram, explanation, worked example, recall Q/A and prerequisite links where relevant. Existing users can add missing catalog topics without overwriting saved notes.
- **Graph intelligence:** undirected edge strength is the count of shared tags, plus one for a manual link. Edge lookup uses a Map for deduplication. Graph filters include collection, tag, update age, connection type and strength; clicking a line explains its relationship. Degree centrality and isolated/weak-link detectors operate on live data.
- **Path finder:** original BFS uses minimum hops; Dijkstra minimizes sum of inverse edge strengths. This Dijkstra implementation uses linear selection of the next vertex, O(V²+E), and is a relationship heuristic, not a guaranteed curricular learning order.
- **Concept search:** local TF-IDF vector similarity with curated concept expansion; no remote AI or embedding API is required. This is lightweight lexical-vector retrieval, not transformer embeddings.
- **Review:** custom max-heap prioritizes due notes; three configurable confidence intervals default to 1/3/7 days. Analytics show confidence, due counts and review history. Intervals are fixed/user-configurable, not a scientifically validated scheduling algorithm.
- **Editing:** lightweight Markdown preview (headings, bullets, bold, inline/fenced code), templates, validated HTTP(S) source URLs, Q/A, prerequisites, small local attachments (PNG/JPEG/WebP/PDF/TXT up to 250 KB), and last five note versions.
- **Backup:** export includes notes, manual edges, review records and interval settings. Import validates core records and supported metadata. Review progress is separate from the undoable note state. Browser storage is local; backup regularly.
- **Validation:** `node test.cjs` covers core DSA, weighted paths, catalog merging, concept search, review scheduling, Markdown escaping and malformed backups. A browser smoke test verified library import, diagram reader, graph filter, path comparison, flashcards, learning progress and version restore.

### Additional architecture
```
User → Dashboard / visual library / graph / study deck / editor
                    ↓
          app.js + intelligence-ui.js
                    ↓
  dsa.js (hash table, linked lists, stacks, queue, graph, max-heap)
  intelligence.js (weights, Dijkstra, ranker, review, Markdown)
  visual-library.js (35 structured lessons)
                    ↓
  Browser LocalStorage / portable JSON backup
```

No authentication, cloud synchronization, live collaboration, embeddings, or server is included. Automatic graph/index rebuilding and snapshot undo are retained for predictable small-workspace behavior; the Map eliminates linear duplicate-edge scans, but large workspaces are not production-scale benchmarked.


## MVP1: adaptive and explainable learning intelligence

MVP1 builds on the visual knowledge workspace with four targeted upgrades:

- **Heap-optimised Dijkstra:** weighted pathfinding now uses a binary min-heap, reducing the previous linear unsettled-vertex scan to O((V+E) log V) for sparse graphs.
- **Adaptive review intervals:** review outcomes adjust the next interval using the prior interval and recent review history. “Need practice” shortens the interval; “Some confidence” grows it cautiously; “High confidence” grows it more substantially, with a 365-day cap. This is a transparent heuristic, not a validated scientific scheduler.
- **Knowledge-gap detector:** scores notes using isolated/weak graph links, overdue reviews, prior difficulty and missing prerequisite notes.
- **Explainable next-step recommendations:** each recommendation shows the signals behind its priority and practical next actions. These are local rules, not AI-generated predictions.
- **Expanded regression coverage:** adds checks for weighted pathfinding, adaptive intervals and gap/recommendation outputs.

Core notes and search remain browser-local by default. Optional cloud backup is available through a user-owned Supabase project, email OTP sign-in and row-level security; it is not enabled until the project URL, public anon key, SQL schema and email authentication are configured. Cloud backup is manual (Sync / Restore), not real-time collaboration. No service-role key belongs in the browser. No production-scale performance benchmark or hosted-browser smoke test is claimed by this branch.

### Optional cloud backup setup
1. Create a Supabase project and enable email OTP under Authentication → Providers.
2. Run `supabase/mindmap-cloud-sync.sql` in the Supabase SQL Editor.
3. In MindMap, open **Cloud backup**, enter the project URL, public anon key and email, then request the sign-in link.
4. Open the email link in the same browser, then use **Sync now** or **Restore cloud backup**.
5. Keep using Export workspace as an independent portable backup. Never paste a Supabase service-role key into the app.

The app loads the Supabase JavaScript client from jsDelivr for this optional feature. If the CDN is unavailable, the rest of the local app remains usable; cloud sync will not be available.
