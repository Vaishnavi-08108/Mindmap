# MindMap — Your Digital Second Brain

> Turn scattered notes into connected knowledge. Explore relationships, identify learning gaps, and decide what to study next.

MindMap is a browser-based knowledge management and learning workspace built as a **Data Structures and Algorithms (DSA) mini-project**. It connects notes through a visual knowledge graph and applies core data structures and graph algorithms to search, navigation, review, and learning recommendations.

The MVP1 release builds on the visual learning workspace with **heap-optimised weighted pathfinding, adaptive review intervals, knowledge-gap detection, and explainable next-step recommendations**.

<p align="center">
  <strong>Visualise · Connect · Understand · Improve</strong>
</p>

---

## Table of contents

- [What MindMap does](#what-mindmap-does)
- [Key features](#key-features)
- [DSA concepts in action](#dsa-concepts-in-action)
- [How the system works](#how-the-system-works)
- [Run locally](#run-locally)
- [Try the demo workflow](#try-the-demo-workflow)
- [Testing and validation](#testing-and-validation)
- [Optional cloud backup](#optional-cloud-backup)
- [Technical boundaries](#technical-boundaries)

## What MindMap does

Traditional note-taking tools store information as separate pages. MindMap takes a relationship-first approach:

1. Create notes and organise them with tags, topics, and prerequisites.
2. Explore connections in an interactive graph.
3. Search for concepts and trace paths between related notes.
4. Review topics using flashcards and confidence-based feedback.
5. See which topics may need attention and understand why they are recommended.

The result is a personal, visual workspace where the relationships between ideas are as useful as the notes themselves.

## Key features

### 1. Visual knowledge workspace
- Interactive knowledge graph with draggable nodes and zoom controls.
- Automatic relationships based on shared tags, plus manually created links.
- Graph filters for collections, tags, update age, connection type, and relationship strength.
- Knowledge-island and connection-health views to make isolated or weakly connected topics easier to spot.
- Relationship explanations and path exploration.

### 2. Structured visual learning library
- A catalogue of **35 visual learning topics** spanning DSA and supporting subjects.
- Topic-specific diagrams, explanations, worked examples, recall questions, and prerequisite links.
- Existing notes are preserved when catalogue topics are added.

### 3. Search and navigation
- Hash-based indexing for words and tags.
- Local TF-IDF-style lexical vector search with curated concept expansion.
- BFS for minimum-hop paths through unweighted relationships.
- Weighted pathfinding with Dijkstra's algorithm for relationship-strength-aware routes.

### 4. Study and review
- Flashcard-style study deck with confidence feedback.
- Max-heap prioritisation for selecting notes to review.
- Adaptive review intervals that respond to recent review outcomes.
- Review history, confidence summaries, and due-topic analytics.

### 5. Learning intelligence
- Knowledge-gap scoring considers signals such as isolated or weakly connected notes, overdue reviews, previous difficulty, and missing prerequisites.
- Next-step recommendations include reasons and practical actions.
- Recommendations are produced by transparent local rules; they are not AI-generated predictions.

### 6. Editing and data portability
- Note editor with templates and lightweight Markdown preview.
- Prerequisites, recall Q&A, validated source links, and small local attachments.
- Recent note-version history.
- JSON workspace export/import for portable backups.

## DSA concepts in action

MindMap is designed to demonstrate data structures through actual application workflows—not just isolated console examples.

| Data structure / algorithm | Where it is used | Purpose |
|---|---|---|
| Array | Note records and collections | Store and iterate over workspace data |
| Hash table (separate chaining) | Word and tag index | Fast average-case exact lookup |
| Linked adjacency lists | Knowledge graph | Store relationships between notes |
| BFS + queue | Connection explorer | Find minimum-hop paths in an unweighted graph |
| DFS + stack | Graph analysis | Traverse components and explore connectivity |
| Binary min-heap | Weighted Dijkstra | Efficiently select the next lowest-distance vertex |
| Binary max-heap | Study deck | Prioritise notes for review |
| Stack | Undo/redo history | Restore previous workspace snapshots |
| Map | Edge lookup and deduplication | Avoid repeated linear scans when checking graph edges |

### Complexity overview

Let **V** be the number of notes (vertices), **E** the number of graph links (edges), and **K** the number of indexed keys.

| Operation | Complexity | Notes |
|---|---:|---|
| Hash-table exact lookup | Average O(1) + results | Assumes a suitably distributed hash table and low load factor |
| BFS | O(V + E) | Adjacency-list graph |
| DFS | O(V + E) | Adjacency-list graph |
| Heap push / pop | O(log n) | Binary heap |
| Heap peek | O(1) | Root element |
| Heap-based Dijkstra | O((V + E) log V) | Typical bound for a sparse adjacency-list graph with a binary heap |
| Note lookup by ID in the note array | O(V) | The note collection is array-backed |

Actual performance depends on workspace size and browser/device conditions. The project has not been presented as production-scale benchmarked.

## How the system works

```text
                  USER
                   |
       +-----------+-----------+
       |           |           |
    Dashboard   Visual      Study deck
                library
       |           |           |
       +-----------+-----------+
                   |
          Application interface
                   |
       +-----------+------------+
       |                        |
   DSA engine             Learning logic
       |                        |
  Hash table, graph,       Dijkstra, review
  linked lists, queue,     prioritisation,
  stacks, heaps            gap scoring
       |                        |
       +-----------+------------+
                   |
          Browser LocalStorage
                   |
        Portable JSON backup
                   |
       Optional Supabase backup
```

### Main code areas

| Path | Responsibility |
|---|---|
| `dist/index.html` | Application structure and controls |
| `dist/style.css` | Layout, styling, and responsive presentation |
| `dist/app.js` | Main interface, note workflows, graph rendering, and persistence |
| `dist/dsa.js` | Core data structures and graph operations |
| `dist/intelligence.js` | Weighted paths, review logic, prioritisation, and learning intelligence |
| `dist/intelligence-ui.js` | Learning-intelligence interface |
| `dist/visual-library.js` | Structured visual learning catalogue |
| `test.cjs` | DSA and application regression tests |
| `test/` | Additional cloud-sync and browser smoke tests |
| `supabase/mindmap-cloud-sync.sql` | Optional cloud-backup schema and row-level security policies |

## Run locally

MindMap's core experience runs in the browser. No backend, API key, or cloud account is required for local use.

**Requirements**
- A modern desktop browser.
- Python 3 (for the simple local HTTP server).
- Node.js (only if you want to run the automated tests).

**1. Get the MVP1 branch**

Download the repository ZIP from the [MVP1 branch](https://github.com/Vaishnavi-08108/Mindmap/tree/mvp1) and extract it, or clone the repository and switch branches:

```bash
git clone https://github.com/Vaishnavi-08108/Mindmap.git
cd Mindmap
git checkout mvp1
```

**2. Start a local server**

From the repository root:

```bash
python -m http.server 8000 --directory dist
```

On Windows, if the `python` command is unavailable, try:

```powershell
py -m http.server 8000 --directory dist
```

**3. Open the application**

Visit [http://localhost:8000](http://localhost:8000).

> Use the local HTTP server rather than opening the HTML file directly. Browser storage and local asset behaviour are more consistent when the app is served over HTTP.

## Try the demo workflow

Use this short sequence to explore the core DSA features:

1. Open the visual library and inspect a topic diagram, explanation, and recall questions.
2. Create two notes with a shared tag and observe their relationship in the knowledge graph.
3. Search for a word or tag to explore indexed lookup.
4. Open the connection explorer, choose two connected notes, and find a path using BFS or weighted pathfinding.
5. Inspect the DSA lab to explore graph structures and traversal behaviour.
6. Edit or delete a note, then use Undo and Redo to inspect stack-based history.
7. Open the study deck, submit confidence feedback, and observe review prioritisation.
8. Review the learning insights to see gap signals and the reasons behind suggested next steps.
9. Export a JSON backup, refresh the app, and confirm that local workspace data persists.

## Testing and validation

The MVP1 GitHub Actions workflow checks:

- JavaScript syntax for application and test scripts.
- DSA and learning-intelligence regression tests.
- Optional cloud-sync behaviour using a mocked Supabase client.
- Deployment entry point and local asset references.
- Browser end-to-end smoke coverage for key workflows.

**Latest recorded CI run:** [MVP1 checks](https://github.com/Vaishnavi-08108/Mindmap/actions/workflows/mvp1-checks.yml).

A passing automated run is useful regression evidence, but it does not replace manual evaluation on the target device and browser. The mocked cloud test does not establish that a separately configured live Supabase project is working.

To run the core test script locally, use:

```bash
node test.cjs
```

## Optional cloud backup

Local browser storage is the default. MVP1 also includes an optional, manually triggered Supabase backup flow for users who configure their own project.

To enable it:

1. Create a Supabase project and enable email OTP under Authentication providers.
2. Run `supabase/mindmap-cloud-sync.sql` in the Supabase SQL Editor.
3. In MindMap, open **Cloud backup** and enter the project URL, public anon key, and email.
4. Request the sign-in link and open it in the same browser.
5. Use **Sync now** or **Restore cloud backup** when needed.

Cloud backup is **not enabled by default**, is not real-time collaboration, and requires a correctly configured Supabase project. Keep using JSON export as an independent backup. Never put a Supabase service-role key in browser code.

The optional Supabase client is loaded from jsDelivr. If that CDN is unavailable, the core local workspace remains usable, but cloud backup may not load.

## Technical boundaries

MindMap is intentionally transparent about what it does and does not claim:

- The application is implemented in **JavaScript**, with HTML and CSS—not C or Java.
- Core notes, search, and workspace data are browser-local by default.
- Search uses local lexical-vector retrieval and curated concept expansion; it does not use transformer embeddings or a remote AI model.
- Learning-gap scores and next-step suggestions use explainable local heuristics; they are not clinical, pedagogical, or AI predictions.
- Adaptive review intervals are a transparent heuristic, not a scientifically validated spaced-repetition model.
- Supabase backup is optional and requires user configuration; it is not live multi-user collaboration.
- Large-workspace performance has not been established through production-scale benchmarks.

---

## Project

**MindMap — Your Digital Second Brain**  
A DSA mini-project exploring how foundational data structures and algorithms can power a visual, relationship-driven learning workspace.

- Repository: [Vaishnavi-08108/Mindmap](https://github.com/Vaishnavi-08108/Mindmap)
- Branch: [mvp1](https://github.com/Vaishnavi-08108/Mindmap/tree/mvp1)
- Issues and improvements: [GitHub Issues](https://github.com/Vaishnavi-08108/Mindmap/issues)

