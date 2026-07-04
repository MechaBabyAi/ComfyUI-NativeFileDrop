/**
 * ComfyUI-NativeFileDrop
 * Restores native OS file drag-drop onto the ComfyUI canvas (lost in Vue frontend rewrite v0.27+).
 *
 * The paste handler (Ctrl+V) still works via loadGraphData(), so we reuse that path.
 * This extension registers native dragover/drop listeners on the canvas element
 * to read DataTransfer.files, parse .json workflow files, and call loadGraphData().
 */

import { app } from "../../scripts/app.js";

app.registerExtension({
    name: "ComfyUI.NativeFileDrop",

    setup() {
        let attached = false;
        const tryAttach = () => {
            if (attached) return;
            const canvasEl = document.getElementById("graph-canvas");
            if (canvasEl) {
                attachDropHandlers(canvasEl);
                attached = true;
            }
        };

        // Try immediately; if canvas not mounted yet, observe for it
        tryAttach();
        if (!attached) {
            const observer = new MutationObserver(() => {
                tryAttach();
                if (attached) observer.disconnect();
            });
            observer.observe(document.body, { childList: true, subtree: true });
            // Safety timeout
            setTimeout(() => {
                if (!attached) {
                    tryAttach();
                    observer.disconnect();
                }
            }, 5000);
        }
    }
});

function attachDropHandlers(canvasEl) {
    canvasEl.addEventListener("dragover", (e) => {
        // Only handle if there are files being dragged (from OS file manager)
        if (e.dataTransfer && e.dataTransfer.types.includes("Files")) {
            e.preventDefault(); // Allow drop
            e.dataTransfer.dropEffect = "copy";
        }
    });

    canvasEl.addEventListener("drop", async (e) => {
        if (!e.dataTransfer || !e.dataTransfer.files || e.dataTransfer.files.length === 0) {
            return;
        }

        const files = e.dataTransfer.files;
        for (const file of files) {
            if (!file.name.endsWith(".json")) continue;

            e.preventDefault();
            e.stopPropagation();

            try {
                const text = await file.text();
                const data = JSON.parse(text);
                // Validate: ComfyUI canvas format has 'nodes', API format has 'class_type'
                if (data && (data.nodes !== undefined || data.class_type !== undefined)) {
                    await app.loadGraphData(data);
                    console.log(`[NativeFileDrop] Loaded workflow from: ${file.name}`);
                } else {
                    console.warn(`[NativeFileDrop] JSON does not appear to be a ComfyUI workflow: ${file.name}`);
                }
            } catch (err) {
                console.error(`[NativeFileDrop] Failed to load workflow from ${file.name}:`, err);
            }
            return; // Only process the first JSON file
        }
    });

    console.log("[NativeFileDrop] Native file drag-drop handlers attached to canvas");
}
