# Pixel edits

Open ../pixel-desk.html in a browser and load a PNG from assets/vikings159. Compare neighboring poses with the arrow keys and previous-pose overlay. Sample from the retained palette with right click. Export the JSON here with a 159- filename prefix. Earlier edits are baked into the retained input. Patches apply in filename order after the procedural passes, so later corrections win. Each key is cell,x,y in 80-pixel native coordinates. Null clears a pixel.

Run node tools/art/vikings/compile-motion159.mjs from the project root, then node --test tests/unit/ladder157.test.js and node tests/browser/ladder157.mjs. For a new pose, inspect the frame before and after it as well as the loop seam in both directions. Keep eyes under the visor, palms behind solid shield faces and the blade in the gripping hand. Look at actual motion at 1×, 2× and phone size before approving.
