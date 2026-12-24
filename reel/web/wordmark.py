# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "scipy", "pillow"]
# ///
"""Turn the glowing wordmark bitmap into a signed distance field.

The field upsamples cleanly, so the renderer can draw the mark at any size with
a hard edge. The glow around the letters is dropped by the threshold.
"""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

here = Path(__file__).resolve().parent
source = here.parents[1] / "assets" / "silkcircuit-wordmark-source.png"
UP = 4
SPREAD = 14.0

rgb = Image.open(source).convert("RGB")
rgb = rgb.resize((rgb.width * UP, rgb.height * UP), Image.Resampling.BICUBIC)
value = np.asarray(rgb).max(axis=2).astype(np.float32) / 255
value = nd.gaussian_filter(value, UP * 0.6)
mask = value > 0.62

labels, count = nd.label(mask)
sizes = nd.sum(mask, labels, range(1, count + 1))
mask = np.isin(labels, 1 + np.flatnonzero(sizes > 400 * UP))

ys, xs = np.nonzero(mask)
pad = int(SPREAD * UP) + 8
y0, y1 = ys.min() - pad, ys.max() + pad
x0, x1 = xs.min() - pad, xs.max() + pad
mask = mask[y0:y1, x0:x1]
color = np.asarray(rgb)[y0:y1, x0:x1]

inside = nd.distance_transform_edt(mask)
outside = nd.distance_transform_edt(~mask)
field = (inside - outside) / UP
field = nd.zoom(nd.gaussian_filter(field, UP * 0.5), 0.5, order=1)
out = np.clip(field / SPREAD * 0.5 + 0.5, 0, 1)
Image.fromarray((out * 255).round().astype(np.uint8), "L").save(
    here / "assets" / "wordmark-sdf.png"
)

pink = mask & (color[..., 0] > 180)
cyan = mask & (color[..., 0] < 120)
split = (np.nonzero(cyan)[1].max() + np.nonzero(pink)[1].min()) / 2 / mask.shape[1]
meta = {
    "width": out.shape[1],
    "height": out.shape[0],
    "spread": SPREAD * UP * 0.5,
    "split": round(float(split), 5),
    "pad": pad * 0.5,
    "cyan": [int(v) for v in np.median(color[cyan], axis=0)],
    "pink": [int(v) for v in np.median(color[pink], axis=0)],
}
(here / "assets" / "wordmark.json").write_text(json.dumps(meta, indent=2) + "\n")
print(json.dumps(meta), file=sys.stderr)
