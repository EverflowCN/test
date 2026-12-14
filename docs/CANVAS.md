# Knowledge Canvas
- Uses MIT React Flow (@xyflow/react) official nodes, edges, Controls, MiniMap, Background, hooks and addEdge. No handwritten graph drawing or drag/zoom system.
- G6 remains a read-only projection of shared knowledge data. The personal React Flow canvas stores IDs, positions, note text and personal edges, never duplicate question stems or answers. One draft per subject, local browser only.
- JSON Canvas 1.0 export uses text nodes and valid edge references; imported resources are represented by labels, not embedded files. Import and full format round-trip are not implemented.
- Separate on-demand Vite library build; single-file offline preview does not embed this engine. Use full dist via HTTP for interactive graph/flow. Source: https://github.com/xyflow/xyflow ; https://jsoncanvas.org/spec/1.0/ .
