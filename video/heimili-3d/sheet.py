import sys
from PIL import Image
fs=sys.argv[1:]; cols=3; rows=-(-len(fs)//cols)
sh=Image.new('RGB',(960*cols,540*rows))
for k,f in enumerate(fs): sh.paste(Image.open(f'out/still_{int(f):04d}.jpg').resize((960,540),Image.LANCZOS),((k%cols)*960,(k//cols)*540))
sh.save('out/sheet.jpg',quality=86)
