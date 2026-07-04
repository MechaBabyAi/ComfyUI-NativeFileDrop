"""
ComfyUI-NativeFileDrop: Restores native OS file drag-drop onto the canvas.
The Vue frontend rewrite (v0.27+) lost the native dragover/drop handlers
that loaded workflow JSON files dragged from the OS file manager onto the canvas.
This extension re-adds that functionality.
"""

WEB_DIRECTORY = "./web"

__all__ = ["WEB_DIRECTORY"]
