# Compares the bound furniture glbs with their sizes before the redraw (furniture-old-sizes.json: lo, hi in metres, triangles, bytes).
# python3 tools/cubeclysm/furniture-sizes.py [--all]   (default: only models that are off the ground, moved by over 6 cm, or over 3000 triangles)
import json,os,struct,sys
H=os.path.dirname(os.path.abspath(__file__)); L=os.path.join(H,'..','..','models','cubeclysm','furniture')
def mat(n):
    if 'matrix' in n: m=n['matrix']; return [[m[c*4+r] for c in range(4)] for r in range(4)]
    x,y,z,w=n.get('rotation',[0,0,0,1]); s=n.get('scale',[1,1,1]); t=n.get('translation',[0,0,0])
    R=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
    return [[R[r][c]*s[c] for c in range(3)]+[t[r]] for r in range(3)]+[[0,0,0,1]]
mul=lambda a,b:[[sum(a[r][k]*b[k][c] for k in range(4)) for c in range(4)] for r in range(4)]
def size(path):
    b=open(path,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); lo=[9e9]*3; hi=[-9e9]*3; tris=0
    I=[[float(r==c) for c in range(4)] for r in range(4)]
    binoff=20+n+8
    st=[(i,I) for i in g['scenes'][g.get('scene',0)]['nodes']]
    while st:
        i,M=st.pop(); nd=g['nodes'][i]; M=mul(M,mat(nd)); st+= [(c,M) for c in nd.get('children',[])]
        if 'mesh' in nd:
            for p in g['meshes'][nd['mesh']]['primitives']:
                a=g['accessors'][p['attributes']['POSITION']]; tris+=g['accessors'][p['indices']]['count']//3 if 'indices' in p else a['count']//3
                for k in range(8):
                    v=[(a['max'] if k>>j&1 else a['min'])[j] for j in range(3)]; 
                    d=32767 if a['componentType']==5122 and a.get('normalized') else 1
                    v=[q/d for q in v]
                    for r in range(3):
                        q=sum(M[r][c]*v[c] for c in range(3))+M[r][3]; lo[r]=min(lo[r],q); hi[r]=max(hi[r],q)
    return lo,hi,tris,len(b)
if __name__=='__main__':
    old=json.load(open(os.path.join(H,'furniture-old-sizes.json'))); same=0
    for i,(l0,h0,t0,b0) in old.items():
        lo,hi,t,b=size(os.path.join(L,i+'.glb')); same+=b==b0 and t==t0
        d=lambda l,h:'x'.join(str(round((h[k]-l[k])*1000)) for k in (0,2,1))
        off=max(abs((h0[k]-l0[k])-(hi[k]-lo[k])) for k in range(3))>.06 or abs(lo[1])>.004 or t>3000
        if off or '--all' in sys.argv: print(f"{i:36} {d(l0,h0):>16} -> {d(lo,hi):>16}  y0 {lo[1]*1000:.0f}  {t0} -> {t} tris")
    print(len(old),'checked;',same,'identical to the old model (not rebuilt)')
