# Baleog single-sword walk

Source gate accepted for raw.png. The first generation material-reference.png was too detailed for the 36–38 native pixel character. The second pass used the corrected procedural guide and the first render as material reference. Both prompts are preserved. Compare the 64-pixel guide cells and registered generated sheet to the final 80-pixel cells at two world units per pixel. Run python tools/art/vikings/guide160.py to reproduce the input. Run node tools/art/vikings/compile160.mjs with the retained raw output to reproduce the shipping sheet.

The legacy walk guide placed a sword in the camera-near fist. The later forward sword left a diagonal steel streak across the chest. The new rig binds exactly one sword to the screen-right arm when facing right. The new arm and navy chest samples replace the old weapon region. Native cleanup adds a leather cuff, knuckles, and a single rigid blade on the forward grip. Retained the existing helmet, eyes, beard, leg cycle and other actions.

Runtime and aesthetic gates accepted. Checked the actual eight walk cells in Clockwork at 1×, 2× and portrait 1.5× and the mirrored six-frame slash. The empty arm now crosses dark armor without a diagonal steel streak. Gallery shows the new guide, generated pass and corrected game frame. Unit checks cover the actual guide grip and silver on both sides of the body.
