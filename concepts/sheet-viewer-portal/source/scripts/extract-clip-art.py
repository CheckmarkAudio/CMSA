import numpy as np, glob, os, re
from PIL import Image
from scipy import ndimage as ndi
D=glob.glob('/workspace/art-src/ARCHIVE/**/audio-clip-art-2026-09-09',recursive=True)[0]
names={1:'speakers',2:'rack',3:'headset',4:'disc',5:'synth',6:'piano',7:'guitar',8:'mic'}
GOLD=(221,193,141)
OUT='/workspace/art-out/icons2'; os.makedirs(OUT,exist_ok=True)
for f in sorted(glob.glob(D+'/audio-clip-art-0*.png')):
    n=int(re.search(r'art-0(\d)',os.path.basename(f)).group(1)); nm=names[n]
    a=np.asarray(Image.open(f).convert('L')).astype(float)[130:1226,26:1228]
    m=a>70
    H=lambda s:s[0].stop-s[0].start; W=lambda s:s[1].stop-s[1].start
    ins=lambda a_,b_: a_[0].start>=b_[0].start-2 and a_[0].stop<=b_[0].stop+2 and a_[1].start>=b_[1].start-2 and a_[1].stop<=b_[1].stop+2
    for it in (13,12,11,10,9,15):
        lab,k=ndi.label(ndi.binary_dilation(m,iterations=it)); objs=ndi.find_objects(lab)
        cand=[s for s in objs if not (H(s)<75 and W(s)<110)]
        icons=[s for s in cand if not any(o is not s and ins(s,o) for o in cand)]
        if len(icons)==9: break
    rows=sorted(icons,key=lambda s:(s[0].start+s[0].stop)/2)
    ordered=[]
    for r in range(3): ordered+=sorted(rows[r*3:r*3+3],key=lambda s:s[1].start)
    print(nm,len(icons))
    if len(icons)!=9: continue
    for idx,sl in enumerate(ordered,1):
        sub=a[sl]; mm=sub>70
        # remove label comps (small, below the main body)
        l2,k2=ndi.label(ndi.binary_dilation(mm,iterations=5)); o2=ndi.find_objects(l2)
        big=[s for s in o2 if max(H(s),W(s))>=110]
        bottom=max([s[0].stop for s in big if H(s)>40] or [sub.shape[0]])
        keep=np.ones(sub.shape,bool)
        for i,s in enumerate(o2):
            if H(s)<75 and W(s)<110 and s[0].start>=bottom-6: keep[s]&=~(l2[s]==i+1)
        sub=np.where(keep,sub,0); ys,xs=np.where(sub>70)
        crop=sub[max(0,ys.min()-4):ys.max()+5,max(0,xs.min()-4):xs.max()+5]
        alpha=np.clip(crop/190.0*255*1.1,0,255).astype(np.uint8); alpha[crop<22]=0
        out=np.zeros(crop.shape+(4,),np.uint8); out[...,0],out[...,1],out[...,2]=GOLD; out[...,3]=alpha
        img=Image.fromarray(out,'RGBA')
        if img.width>640: img=img.resize((640,int(img.height*640/img.width)),Image.LANCZOS)
        img.save(f'{OUT}/{nm}-{idx}.png',optimize=True)
