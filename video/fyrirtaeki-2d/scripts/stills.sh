#!/bin/bash
# Render half-size stills of the given frames into out/ and tile them into out/sheet.jpg
for fr in "$@"; do npx remotion still src/index.ts Fyrirtaeki out/s-$fr.jpg --frame=$fr --scale=0.5 --log=error 2>&1 | tail -3; done
python3 - "$@" <<'P'
import sys
from PIL import Image
fs=sys.argv[1:]; cols=3; rows=-(-len(fs)//cols)
sh=Image.new('RGB',(960*cols,540*rows))
for k,f in enumerate(fs): sh.paste(Image.open(f'out/s-{f}.jpg'),((k%cols)*960,(k//cols)*540))
sh.save('out/sheet.jpg',quality=85)
P
