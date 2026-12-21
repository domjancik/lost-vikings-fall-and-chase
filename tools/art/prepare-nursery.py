"""Extract the four 32px form strips and 48px machine cells from enlarged pixel art."""
from pathlib import Path
from PIL import Image
root = Path('assets/nursery')
for name, size in [('kit',48), ('forms',32)]:
    source = Image.open(root/'source'/('forms2.png' if name=='forms' else 'kit.png')).convert('RGBA')
    sheet = Image.new('RGBA',(size*4,size*4))
    for i in range(16):
        x,y = i%4,i//4
        w = source.width/4
        cell = source.crop(tuple(round(n*w) for n in (x,y,x+1,y+1)))
        if name=='forms':
            xs=[0,314,626,907,1254]
            ys=[0,332,630,922,1254]
            cell=source.crop((xs[x],ys[y],xs[x+1],ys[y+1]))
        for j,(r,g,b,a) in enumerate(cell.getdata()):
            if r>95 and b>95 and g<min(r,b)*.56 and r>b*.65:
                cell.putpixel((j%cell.width,j//cell.width),(0,0,0,0))
        cell = cell.crop(cell.getbbox())

        height = min(size,round(size*cell.height/cell.width)) if name=='kit' else [23,25,25,26][y]
        if name=='forms' and i==3: height=19
        cell=cell.resize((min(size,round(cell.width*height/cell.height)),height),Image.Resampling.NEAREST)
        sheet.paste(cell,(x*size+(size-cell.width)//2,(y+1)*size-height))
    sheet.save(root/f'{name}.png')

source=Image.open(root/'source'/'makers.png').convert('RGBA')
for j,(r,g,b,a) in enumerate(source.getdata()):
    if r>95 and b>95 and g<min(r,b)*.56 and r>b*.65:
        source.putpixel((j%source.width,j//source.width),(0,0,0,0))
sheet=Image.new('RGBA',(54,25))
for i in range(2):
    cell=source.crop((627*i,0,627*(i+1),460))
    sheet.paste(cell.crop(cell.getbbox()).resize((27,25),Image.Resampling.NEAREST),(27*i,0))
sheet.save(root/'carriers.png')
# Black keys out the interior so the live refracted scene shows through.
glass=Image.open(root/'source'/'glass.png').convert('RGBA')
glass=glass.resize((96,96),Image.Resampling.NEAREST)
for y in range(96):
    for x in range(96):
        if max(glass.getpixel((x,y))[:3])<12:
            glass.putpixel((x,y),(0,0,0,0))
glass.save(root/'parent.png')
