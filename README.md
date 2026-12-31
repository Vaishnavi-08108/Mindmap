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
- **Concept search:** local keyword ranking and curated synonym/phrase expansion; no external AI, vector embeddings, or server.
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

## Version 5: Interactive topic lessons and tutor memory
- 35 detailed lessons and 156 step-by-step worked-example states. Topic-specific diagrams change with Next, Back, Play, Reset and individual step selection; explanations and implementation examples are provided alongside the simulation.
- Clicking a knowledge graph node opens the corresponding lesson, which also shows connected notes, prerequisites and editable personal notes.
- The topic tutor retrieves explanations from structured lesson data, understands supported short follow-ups, recalls saved questions and flags repeated questions. It is rule-based and retrieval-based, **not** a generative language model.
- Each topic saves its conversation (up to 24 exchanges) and current step separately in browser local storage. Workspace export includes the tutor memory, which can be restored from a valid backup. No cross-user or cross-device sync.
- DSA internals remains a separate demonstration of the actual linked adjacency lists, hash table, stacks and traversals used in the project.
- `lessons.js` holds educational data; `lesson-ui.js` manages interactive visual state and browser persistence; `topic-tutor.js` provides the local tutor answer engine. `intelligence-ui.js` connects these features to the topic reader and `app.js` connects it to the graph.
- Validation: `node test.cjs` exercises lesson coverage, steps, retrieval, follow-up, recall, and fallback. Browser smoke test verified stack steps and tutor replies, independent topic conversations, retained steps/questions across navigation, and graph node → interactive lesson.

## Version 6: Focused revision and operation simulator
- The dashboard and topic library are simplified; optional tools remain accessible under More tools. Each topic opens a four-tab reader (Simulation, Quick revision, Ask tutor, My notes & links).
- `simulator.js` calculates actual state transitions with trace frames containing an active teaching-pseudocode line and a concise explanation. All 35 lessons include line-linked simulation or fixed worked-example walkthroughs. Core structures support configurable inputs and operations: arrays, stacks, linear/circular/deque/priority queues, singly/doubly linked lists, hash chains/probing, BSTs, heaps, traversal, BFS/DFS and Dijkstra.
- The queue visualizer shows physical indices, front/rear/count, wraparound, insert/delete/peek/search, and deque operations at both ends. Priority queue uses a sorted array, not a heap; insertion/removal may involve shifts, O(n).
- `queue-code.js` generates standalone C99 example programs for all four queue representations; 22 generated operation programs compiled and ran. The visualizer itself runs JavaScript state transitions; the code walkthrough is pedagogical pseudocode, not a general C compiler.
- `revision-ui.js` keeps only one study tab visible. Input examples, operation, type and step are saved in browser LocalStorage per topic; existing tutor history remains separate and the tutor can answer about the current trace. This is a lesson-based local tutor, not a generative AI model.
- `node test.cjs` validates all topic/type/operation choices, line bounds, empty/full inputs and representative final array, queue, stack, list, hash, graph and BST states.

## Version 7: Overview cover
- Redesigned the Overview with an interactive 2D knowledge map linking directly to Stacks, Queues, Trees, Graphs and the full knowledge graph. Existing lessons and data structures are unchanged.
