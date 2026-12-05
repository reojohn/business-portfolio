from pathlib import Path
import numpy as np, cv2
from PIL import Image
from scipy.ndimage import gaussian_filter1d, gaussian_filter, binary_fill_holes, label, map_coordinates
from scipy.interpolate import PchipInterpolator
from scipy.spatial import cKDTree
ROOT=Path(__file__).resolve().parent; A=ROOT; A.mkdir(exist_ok=True)
# Input is the approved, generated portrait and the latest pair of sculptures.
photo=Image.open(A/'photo.png').convert('RGB'); W,H=photo.size
pair=Image.open(A/'clay-pair.png').convert('RGB'); pw,ph=pair.size
# Split and center each reference, preserving a common vertical scale.
front=pair.crop((0,0,int(pw*.54),ph)); side=pair.crop((int(pw*.54),0,pw,ph))
# Fit into same 1200x896 frame, without stretching either image.
def prepare(im,name):
 im.thumbnail((1200,896),Image.Resampling.LANCZOS); out=Image.new('RGB',(1200,896),'white');out.paste(im,((1200-im.width)//2,(896-im.height)//2));out.save(A/name)
 return out
prepare(front,'clay-front.png');prepare(side,'clay-side.png')
# Work in 850x478 coordinates, then refine the foreground at full photo resolution.
w,h=850,478
im=np.asarray(photo.resize((w,h),Image.Resampling.LANCZOS));
# Manually traced silhouette anchors; no changes to the approved facial pixels.
ys=np.array([22,30,38,48,60,75,90,110,130,150,170,190,210,230,250,270,280,290,302,312,322,332,345,355,370,390,415,445,477])
left=np.array([420,389,364,350,336,322,313,308,306,310,319,337,341,351,364,370,357,339,318,298,251,240,239,224,208,194,185,178,171])
right=np.array([425,455,477,490,503,514,521,523,521,519,511,508,502,493,486,481,500,517,530,550,593,599,601,619,637,649,660,666,671])
y=np.arange(h); l=PchipInterpolator(ys,left)(np.clip(y,ys[0],ys[-1])); r=PchipInterpolator(ys,right)(np.clip(y,ys[0],ys[-1]));xx=np.arange(w)[None,:]; shape=(xx>=l[:,None])&(xx<=r[:,None])&(y[:,None]>=ys[0]);
# GrabCut around the manually defined contour; keep the original image pixels.
mask=np.where(shape,cv2.GC_PR_FGD,cv2.GC_BGD).astype('uint8'); outer=cv2.dilate(shape.astype('uint8'),np.ones((25,25),np.uint8)).astype(bool); inner=cv2.erode(shape.astype('uint8'),np.ones((25,25),np.uint8)).astype(bool);mask[outer&~shape]=cv2.GC_PR_BGD;mask[inner]=cv2.GC_FGD
try:
 cv2.grabCut(im.copy(),mask,None,np.zeros((1,65),np.float64),np.zeros((1,65),np.float64),4,cv2.GC_INIT_WITH_MASK)
 fg=(mask==cv2.GC_FGD)|(mask==cv2.GC_PR_FGD); lab,n=label(fg); counts=np.bincount(lab.ravel());counts[0]=0; fg=binary_fill_holes(lab==counts.argmax());
except cv2.error: fg=shape
# Blend mask contour gently; bottom must meet crop boundary.
alpha=gaussian_filter(fg.astype(float),.65); alpha[-2:]=np.maximum(alpha[-2:],shape[-2:]); alpha=Image.fromarray(np.uint8(np.clip(alpha,0,1)*255)).resize((W,H),Image.Resampling.LANCZOS)
rgba=photo.copy().convert('RGBA');rgba.putalpha(alpha);rgba.save(ROOT.parent/'public'/'assets'/'portrait.png')
# Read the matching front/side silhouettes from the generated pair (850x425).
g=np.asarray(pair.resize((850,425),Image.Resampling.LANCZOS).convert('L')).astype(float)
def bounds(g,x0,x1,y0=12,y1=397):
 a=g[y0:y1+1,x0:x1]<226; lab,n=label(a); b=np.bincount(lab.ravel());b[0]=0; a=binary_fill_holes(lab==b.argmax());lo=[];hi=[]
 for row in a:
  inds=np.flatnonzero(row);lo.append(inds.min()+x0 if len(inds) else np.nan);hi.append(inds.max()+x0 if len(inds) else np.nan)
 k=np.arange(len(lo));lo=np.array(lo);hi=np.array(hi);good=np.isfinite(lo);return gaussian_filter1d(np.interp(k,k[good],lo[good]),1.2),gaussian_filter1d(np.interp(k,k[good],hi[good]),1.2)
fl,fr=bounds(g,25,450);sl,sr=bounds(g,495,810)
# Map corresponding anatomical landmarks from clay to portrait.
# Top hair, forehead, jaw, neck, collar, chest.
py=np.array([23,100,150,205,252,274,300,345,477]);cy=np.array([13,85,125,166,201,220,239,280,396]);
Y=np.linspace(23,477,455); C=PchipInterpolator(py,cy)(Y); cidx=C-12; I=np.arange(len(fl));FL=np.interp(cidx,I,fl);FR=np.interp(cidx,I,fr);SL=np.interp(cidx,I,sl);SR=np.interp(cidx,I,sr)
# Use the approved photo cutout to align the front outline, smoothing hair irregularities.
ll=[];rr=[]
for yy in Y.astype(int):
 a=np.flatnonzero(fg[yy]);ll.append(a.min() if len(a) else l[yy]);rr.append(a.max() if len(a) else r[yy])
ll=gaussian_filter1d(ll,2.0);rr=gaussian_filter1d(rr,2.0)
# Shape rounded elliptical cross-sections, with the side profile defining front/back depth.
cx=(ll+rr)/2; rx=np.maximum((rr-ll)/2,1); rz=np.maximum((SR-SL)*.5*1.15,1); cz=(620-(SL+SR)/2)*1.15
# Avoid a flat-topped cap and smooth the face oval.
rz=gaussian_filter1d(rz,3);cz=gaussian_filter1d(cz,4);rx[:12]*=np.sqrt(np.linspace(.001,1,12));rz[:12]*=np.sqrt(np.linspace(.001,1,12))
# Stratified area-aware point placement on the elliptical surface; randomized golden-angle rows.
rng=np.random.default_rng(42); N=78000
# Approximate ellipse perimeter and slope corrections to select vertical density.
per=np.pi*(3*(rx+rz)-np.sqrt((3*rx+rz)*(rx+3*rz))); slope=np.sqrt(1+0.35*np.gradient(rx)**2+0.35*np.gradient(rz)**2); weights=per*slope; cdf=np.cumsum(weights);cdf/=cdf[-1]
# generate mesh triangles and sample by area in a jittered low-discrepancy sequence.
# Using inverse ellipse arc length avoids overcrowding at the sides.
q=(np.arange(N)+rng.random(N))/N; yy=np.clip(np.interp(q,cdf,Y)+rng.uniform(-1.5,1.5,N),23,477); theta=(np.arange(N)*.618033988749895+rng.uniform(-.013,.013,N))%1*2*np.pi
interp=lambda a:np.interp(yy,Y,a)
RX,RZ,CX,CZ=map(interp,[rx,rz,cx,cz]); ct,st=np.cos(theta),np.sin(theta)
x=CX+RX*st; z=CZ+RZ*ct
# Normals include the slope of the cross-section.
dx=interp(np.gradient(cx))+interp(np.gradient(rx))*st; dz=interp(np.gradient(cz))+interp(np.gradient(rz))*ct
nx=st/RX; nz=ct/RZ; ny=nx*dx+nz*dz; norm=np.sqrt(nx*nx+ny*ny+nz*nz);nx/=norm;ny/=norm;nz/=norm
# Project clay shading, local contrast and edges onto the surface.
cfy=np.interp(yy,Y,C); fx=np.interp(yy,Y,FL)+(st+1)/2*(np.interp(yy,Y,FR)-np.interp(yy,Y,FL)); sx=np.interp(yy,Y,SL)+(1-ct)/2*(np.interp(yy,Y,SR)-np.interp(yy,Y,SL))
# Stronger local relief from clay shading, not a learned depth model. Bright ridges and dark creases are retained.
soft=gaussian_filter(g,1.0); broad=gaussian_filter(g,8.0); high=soft-broad
edge_y,edge_x=np.gradient(soft)
def sample(img,xx,yy):return map_coordinates(img,[yy,np.clip(xx,0,849)],order=1,mode='nearest')
def tone(xx):
 v=sample(soft,xx,cfy); d=sample(high,xx,cfy); ex=sample(edge_x,xx,cfy); ey=sample(edge_y,xx,cfy)
 # Use both light values and signed local contrast to preserve fabric and hair structure.
 t=np.clip((v-75)/135,0,1)
 return np.clip(.07+.48*t+1.15*d/65+.12*np.clip(np.hypot(ex,ey)/14,0,1),.025,.95)
blend=np.abs(st)**3.7; b=(1-blend)*tone(fx)+blend*tone(sx)
# Keep the oval face featureless, but illuminate it as a smooth rounded surface.
face=(yy>141)&(yy<252)&(np.abs(st)<.72)&(ct>0)
b[face]=.25+.22*ct[face]+.07*(-st[face]);
# Shallow raised detail from signed clay contrast. Fade it away at edges and on the face.
front=np.maximum(ct,0)**1.7; front[face]*=.10
relief=np.clip(sample(high,fx,cfy)/30,-1,1)*5.0*front
z+=relief
nx-=np.clip(sample(edge_x,fx,cfy)/24,-.40,.40)*front
ny+=np.clip(sample(edge_y,fx,cfy)/24,-.40,.40)*front
nn=np.sqrt(nx*nx+ny*ny+nz*nz);nx/=nn;ny/=nn;nz/=nn
b=np.clip(b,.025,.95)
coords=np.column_stack(((x-425)/478,(239-yy)/478,z/478,nx,ny,nz,rng.random(N),b)).astype('<f4');coords=coords[rng.permutation(N)];coords.tofile(ROOT.parent/'public'/'assets'/'dots.bin')
print('Wrote',coords.shape,'bytes',coords.nbytes,'portrait',rgba.size)
