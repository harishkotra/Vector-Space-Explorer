# Space Vector Explorer

A real-time, interactive educational visualizer designed to demystify high-dimensional word representations, vector mathematics, and Dimensionality Reduction algorithms in the browser.

Built in React 18 with Vite, Tailwind CSS, and a custom HTML5 canvas rendering engine, this application bridges the gap between complex linear algebra concepts and developer intuition.

### Screenshots

<img width="1392" height="1183" alt="Screenshot at May 21 22-04-49" src="https://github.com/user-attachments/assets/dfc748b2-f62c-44c9-a25d-1f1dedcffb04" />
<img width="1421" height="1189" alt="Screenshot at May 21 22-04-59" src="https://github.com/user-attachments/assets/45505d6a-66e1-4c69-8c8a-74ab056cd9cf" />
<img width="1528" height="1173" alt="Screenshot at May 21 22-05-14" src="https://github.com/user-attachments/assets/f93679cc-b6a5-4626-8b5f-e3010561379e" />
<img width="1439" height="1188" alt="Screenshot at May 21 22-05-25" src="https://github.com/user-attachments/assets/f98698ed-2565-4f68-830d-e42d9193ae05" />
<img width="819" height="612" alt="Screenshot at May 21 22-05-41" src="https://github.com/user-attachments/assets/c758bf06-3227-49e3-b874-efd2cfb3d2db" />
<img width="1413" height="1185" alt="Screenshot at May 21 22-05-47" src="https://github.com/user-attachments/assets/f1014215-15ad-4764-88fa-fb6c8d779fb8" />
<img width="1526" height="1188" alt="Screenshot at May 21 22-05-55" src="https://github.com/user-attachments/assets/4de3ef65-ce25-4aea-9d8d-108543d21cda" />
<img width="579" height="681" alt="Screenshot at May 21 22-06-06" src="https://github.com/user-attachments/assets/3314fae9-6f80-4147-9f1b-29be5b61b44a" />
<img width="562" height="680" alt="Screenshot at May 21 22-06-14" src="https://github.com/user-attachments/assets/a03d1af2-f2d6-445a-a010-dd71beb2efad" />
<img width="558" height="689" alt="Screenshot at May 21 22-06-21" src="https://github.com/user-attachments/assets/7c441586-7f9c-417b-9474-5a1c5c0df9ed" />

## Key Features

- **Constellation Arena (2D Projection Canvas)**: An interactive graphic workspace that renders word embeddings as "nodes" in a cosmic galaxy. Hover, select, and inspect relationships in real-time.
- **Multiprovider settings system**: Switch seamlessly between a built-in mock simulation engine, OpenAI Cloud, LM Studio (local offline models), Featherless.ai, and OpenRouter.
- **3 Dynamic Interactive Modes**:
  1. **Sandbox mode**: Hand-add arbitrary vocabularies and let the PCA engine dynamically map real-time clustered structures.
  2. **Hot & Cold semantic search**: Challenge your language understanding by trying to find a secret target word. The closer your guess is in true high-dimensional cosine similarity, the closer it pulls towards the center orbit singularity.
  3. **Algebra Lab**: Perform real vector mathematics (e.g. `puppy - dog + cat = kitten`) on 1536-dimensional vectors and trace the trajectory line to its nearest mapped neighbor.
- **Real-Time Telemetry & Raw Data Inspector**: Look under the hood to see mathematical calculations, Euclidean vs. Cosine differences, and raw coordinate outputs in a mock REST console.
- **Vector Academy**: Integrated syllabus containing interactive handbook resources explaining Word Embeddings, dimensionality reduction, and vector search.

## Technology Stack

- **Framework**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, Lucide icons
- **Math Engine**: Principal Component Analysis (covariance matrix calculation, Jacobi eigenvalues, projection coordinates) and high-dimensional distance formulas written in native TypeScript.
- **Animations**: Custom keyframes & dynamic spring-interpolated canvas state managers.

## System Architecture

Below is the dynamic high-level flow of how a human term is ingested, processed, normalized, and visualized in the Vector Space Explorer:

```text
  [ User Interface Input ]
             │
             ▼
  ┌─────────────────────────────────────────┐
  │         Client App (React State)        │
  └──────────────────┬──────────────────────┘
                     │ (Fetch Request)
                     ▼
  ┌─────────────────────────────────────────┐
  │       Embedding Endpoint Router         │
  │  - OpenAI Cloud                         │
  │  - LM Studio (Localhost)                │
  │  - Featherless.ai / OpenRouter          │
  │  - Client-Side Mock Vector Engine       │
  └──────────────────┬──────────────────────┘
                     │ (Returns 1,536-dim Float Array)
                     ▼
  ┌─────────────────────────────────────────┐
  │        Mathematical Middleware          │
  │  1. Compute Cosine & Euclidean Dist     │
  │  2. Matrix Covariance calculation       │
  │  3. Jacobi SVD / Eigenvalue Solver      │
  │  4. Extract 2 Principal Components (PCA)│
  └──────────────────┬──────────────────────┘
                     │ (Returns 2D Projection Coordinates)
                     ▼
  ┌─────────────────────────────────────────┐
  │       Vector Space Galaxy Canvas        │
  │  - Draws orbit grids and node groups    │
  │  - Renders trajectory trajectory math  │
  └─────────────────────────────────────────┘
```

## Quick Start & Installation

To run this visualizer in your local development environment:

### Prerequisites
Ensure you have **Node.js (v18+)** and **npm** or **pnpm** installed on your system.

### 1. Fork and Clone the Repository
```bash
git clone https://github.com/harishkotra/Vector-Space-Explorer.git
cd vector-space-explorer
```

### 2. Install Project Dependencies
```bash
npm install
```

### 3. Run the Development Server
```bash
npm run dev
```
Open your browser to `http://localhost:3000` to interact with your local universe!

### 4. Create local build production bundles
```bash
npm run build
npm run start
```

## Roadmap & Contribution Opportunities

The Vector Space Explorer is fully modular and built to support educational contributions. Here are some incredible ideas you can fork and add:

### 1. 🧊 3D WebGL Projection
- **Description**: Add a toggle from 2D plane projections to a fully immersive 3D interactive orbit sphere using **Three.js** or **@react-three/fiber**.
- **Impact**: Enables users to rotate their mouse around clusters and truly see how a 3D projected subspace captures richer vectors variance than a flat 2D plane.

### 2. 🗄️ Vector Database Simulator (HNSW / IVF-PQ)
- **Description**: Design a visual indexing overlay mapping how databases (like Pinecone, Milvus, Qdrant) narrow down search times. Renders a visible K-D Tree or Voronoi partitioning grid to showcase Approximate Nearest Neighbors (ANN) vs Linear Scans.
- **Impact**: Connects simple embeddings math to how modern high-performance searching scales in commercial applications.

### 3. 🧪 Custom Embedding Comparison Node
- **Description**: Allow users to load and render two DIFFERENT embedding models at once (e.g. comparing OpenAI's `text-embedding-3-small` with local Cohere or HuggingFace embeddings) inside dual side-by-side screens.
- **Impact**: Educates developers on how geometric clusters warp and shift based on model sizes and token vocabularies.

### 4. 📝 Batch PDF/Text Embeddings Ingestion
- **Description**: Build a file drop area where markdown or TXT files can be sliced into sentences, vectorized, and visualised. Let users select a text cluster on the canvas to read the actual document segment.
- **Impact**: Teaches the core mechanics of Retrieval-Augmented Generation (RAG) chunking graphically.
