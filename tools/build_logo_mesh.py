"""Run from repo root: uv run --with scikit-image --with pillow --with fast-simplification tools/build_logo_mesh.py"""
from pathlib import Path
import fast_simplification
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates, minimum_filter
from skimage.measure import marching_cubes

# Rounded extrusion. Smooth the signed distance before meshing to remove pixel steps.
mask = np.asarray(Image.open('logo-mark-blue-v2.png'))[:, :, 3] > 128
d = gaussian_filter(distance_transform_edt(~mask) - distance_transform_edt(mask), 2.1)
# Inset wide strokes while preserving the delicate constellation links.
radius = gaussian_filter(-minimum_filter(d, size=21), 3)
d += np.clip((radius - 3) * .31, .45, 2.6)
z = np.arange(-18, 19)[:, None, None]
field = gaussian_filter(np.hypot(np.maximum(d + 6.8, 0), np.maximum(abs(z) - 1, 0)) - 6.8, 1.1)
vertices, faces, _, _ = marching_cubes(field, 0, allow_degenerate=False)
v, f = fast_simplification.simplify(vertices, faces, target_count=30000, agg=4)
# Sample normals on the smooth field instead of averaging the simplified facets.
n = np.stack([map_coordinates(g, v.T, order=1) for g in np.gradient(field)], axis=1)
n /= np.linalg.norm(n, axis=1, keepdims=True)
v = (v - [18, 252, 260]) / 256
assert len(v) < 65536 and np.isfinite(n).all()
edges, count = np.unique(np.sort(np.vstack([f[:,[0,1]], f[:,[1,2]], f[:,[2,0]]]),axis=1),axis=0,return_counts=True)
assert np.all(count == 2), 'mesh has an open or non-manifold edge'
with Path('assets/models/elephant.bin').open('wb') as out:
    np.array([len(v)], dtype='<u4').tofile(out)
    np.rint(np.hstack([v[:,::-1],n[:,::-1]]) * ([32767,-32767,32767]*2)).astype('<i2').tofile(out)
    f.astype('<u2').tofile(out)
print(len(v), 'vertices,', len(f), 'triangles')
