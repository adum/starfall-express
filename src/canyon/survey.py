"""Optional source-data step. The game ships the packed relief, no Python needed.

python src/canyon/survey.py path/to/tiffs
Requires NumPy and rasterio and these two public-domain USGS 3DEP 1" DEMs:
https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n37w113/USGS_1_n37w113.tif
https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n37w112/USGS_1_n37w112.tif
"""
from pathlib import Path
import sys
import numpy as np
import rasterio

def survey(directory):
    # Local east/south grid near Bright Angel Canyon. Preserve roughly
    # native samples near the track and progressively thin out to the rims.
    x = np.r_[-1736:-296:10, -296:184:2.5, 184:857:8]
    east = np.r_[-640:-160:10, -160:680:2.5, 680:1080:5, 1080:1921:10]
    lon = -112.153 + east[:, None] * 12 / 90000
    lat = 36.1016 - x[None, :] * 12 / 111000
    heights = np.zeros((len(east), len(x)))
    for w in (113, 112):
        with rasterio.open(directory / f'USGS_1_n37w{w}.tif') as dem:
            col, row = ~dem.transform * (lon, lat)
            field = dem.read(1)
        pick = (lon[:, 0] >= -w) & (lon[:, 0] < 1 - w)
        u, v = col[pick] - .5, row[pick] - .5
        i, j = u.astype(int), v.astype(int)
        a, b = u - i, v - j
        heights[pick] = ((1 - b) * ((1 - a)*field[j,i] + a*field[j,i+1])
                         + b * ((1 - a)*field[j+1,i] + a*field[j+1,i+1]))
    assert 400 < heights.min() < 760 and 2200 < heights.max() < 3200
    # Two-metre units, one signed byte per difference except at tall cliffs.
    packet = bytearray()
    for axis in (x, east):
        packet.extend(len(axis).to_bytes(2, 'little'))
        packet.extend((axis * 2).astype('<i2').tobytes())
    prev = 0
    for ht in np.rint(heights / 2).astype(int).flat:
        delta = ht - prev
        if -128 < delta < 128:
            packet.append(delta & 255)
        else:
            packet.append(128)
            packet.extend(int(ht).to_bytes(2, 'little'))
        prev = ht
    return packet

if __name__ == '__main__':
    Path(__file__).with_name('plateau.bin').write_bytes(survey(Path(sys.argv[1])))
