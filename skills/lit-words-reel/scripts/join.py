"""Does the movement go through each cut? Ten frames round every cut, and the camera movement before and after it.

  python join.py <video.mp4> <out.jpg> <first frame of each shot except the first, comma separated>

Prints zoom (% per frame, + = forward) and pan (px per frame at 1080 wide) on both sides. "same way" is 1 when the direction goes on, -1 when it turns round.
It is measured from the picture, so large moving objects disturb it. Look at the sheet. Takes a few seconds.
"""
import cv2,sys,numpy as np
v,out,cuts=sys.argv[1],sys.argv[2],[int(x) for x in sys.argv[3].split(',')]
c=cv2.VideoCapture(v);F=[]
while len(F)<max(cuts)+12:
    ok,f=c.read()
    if not ok:break
    F.append(cv2.resize(f,(180,320),interpolation=3))
G=[cv2.cvtColor(f,6) for f in F];d=cv2.DISOpticalFlow_create(1);Y,X=np.mgrid[0:320,0:180].astype(float);X-=90;Y-=160
def mv(a,b):
    q=d.calc(G[a],G[b],None);u,w=q[...,0],q[...,1];g=np.hypot(cv2.Sobel(G[a],5,1,0),cv2.Sobel(G[a],5,0,1))>25
    if g.sum()<400:return 0,0,0
    A=np.c_[X[g],np.ones(g.sum()),np.zeros(g.sum())];B=np.c_[Y[g],np.zeros(g.sum()),np.ones(g.sum())]
    M=np.r_[A,B];r=np.r_[u[g],w[g]];wt=np.ones(len(r))
    for _ in range(5):
        s=np.linalg.lstsq(M*wt[:,None],r*wt,rcond=None)[0];wt=1/np.sqrt(1+(M@s-r)**2)
    return s[0]*100,s[1]*6,s[2]*6
rows=[]
for k in cuts:
    A=np.median([mv(i,i+1) for i in range(k-5,k-1)],0);B=np.median([mv(i,i+1) for i in range(k,k+4)],0)
    ha,hb=[cv2.calcHist([cv2.cvtColor(F[i],cv2.COLOR_BGR2LAB)],[0,1,2],None,[4,8,8],[0,256,90,170,90,170]).ravel() for i in(k-4,min(k+5,len(F)-1))]
    sim=float(np.sqrt(ha/ha.sum())@np.sqrt(hb/hb.sum()))
    cosang=float(np.dot([A[0]*9,A[1],A[2]],[B[0]*9,B[1],B[2]])/(np.linalg.norm([A[0]*9,A[1],A[2]])*np.linalg.norm([B[0]*9,B[1],B[2]])+1e-6))
    print(f'{k:4d} before zoom {A[0]:+5.1f}% pan {A[1]:+6.0f},{A[2]:+6.0f} | after zoom {B[0]:+5.1f}% pan {B[1]:+6.0f},{B[2]:+6.0f} | same way {cosang:+.2f} | colour same {sim:.2f}')
    rows.append(np.hstack([F[min(max(i,0),len(F)-1)] for i in(k-12,k-6,k-3,k-2,k-1,k,k+1,k+2,k+4,k+8)]))
    cv2.putText(rows[-1],str(k),(4,24),0,.8,(0,255,255),2);cv2.line(rows[-1],(900,0),(900,320),(0,255,255),3)
n=(len(rows)+1)//2;rows+= [rows[0]*0]*(2*n-len(rows));cv2.imwrite(out,np.hstack([np.vstack(rows[:n]),np.vstack(rows[n:])]))
