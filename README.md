# ComfyUI-NativeFileDrop

Restores native OS file drag-drop onto the ComfyUI canvas.

## Problem

ComfyUI v0.27+ Vue frontend rewrite lost the native `dragover`/`drop` event handlers. Dragging a workflow `.json` file from the OS file manager onto the canvas no longer loads it. The paste handler (Ctrl+V) still works via `loadGraphData()`, but drag-drop is broken.

## Solution

This lightweight extension re-registers native `dragover` and `drop` event listeners on the `#graph-canvas` element. When a `.json` file is dropped, it reads the file via `DataTransfer`, parses it, validates it as a ComfyUI workflow (canvas format with `nodes` or API format with `class_type`), and calls `app.loadGraphData()`.

## Installation

Clone into your ComfyUI `custom_nodes` directory:

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/MechaBabyAi/ComfyUI-NativeFileDrop.git
```

Restart ComfyUI.

## How It Works

1. On setup, finds the `#graph-canvas` element (with MutationObserver fallback for late mounting)
2. Registers `dragover` — prevents default and sets `dropEffect = "copy"` for file drags
3. Registers `drop` — reads `.json` files from `DataTransfer`, parses, validates, and calls `loadGraphData()`

No backend nodes, no API routes, no configuration needed.
