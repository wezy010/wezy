import numpy as np, wave
SR=44100; BPM=100; BEAT=60/BPM
D=48*BEAT; N=int(SR*D)
out=np.zeros((N,2)); rv=np.zeros((N,2))
rng=np.random.default_rng(11)
hz=lambda m:440*2**((m-69)/12)
Bt=lambda b:b*BEAT
def put(sig,start,pan=0.,send=.25,amp=1.):
    s=int(start*SR)
    if s>=N or s+len(sig)<0: return
    if s<0: sig=sig[-s:]; s=0
    e=min(N,s+len(sig)); x=sig[:e-s]*amp; l=np.sqrt(.5-pan/2); r=np.sqrt(.5+pan/2)
    out[s:e,0]+=x*l; out[s:e,1]+=x*r; rv[s:e,0]+=x*l*send; rv[s:e,1]+=x*r*send
hash = lambda n: (np.sin(n*127.1)*43758.5453)%1
def lp(x,k): return np.convolve(x,np.ones(k)/k,'same')
def kick(st,amp=1.):
    n=int(.5*SR); t=np.arange(n)/SR; f=42+110*np.exp(-t*30); s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*6)
    s+=rng.standard_normal(n)*np.exp(-t*120)*.2; put(np.tanh(s*1.5),st,0,.03,amp)
def snare(st,amp=.5):
    n=int(.35*SR); t=np.arange(n)/SR; nz=np.diff(rng.standard_normal(n+1))*.5
    s=nz*np.exp(-t*14)+np.sin(2*np.pi*185*t)*np.exp(-t*25)*.8; put(s,st,.05,.35,amp)
def tom(st,m=45,amp=.5):
    n=int(.6*SR); t=np.arange(n)/SR; f=hz(m)*(1+.5*np.exp(-t*20)); put(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*6),st,(m-45)*.05,.4,amp)
def hat(st,amp=.05):
    n=int(.05*SR); t=np.arange(n)/SR; put(np.diff(rng.standard_normal(n+1))*np.exp(-t*90),st,.3,.05,amp)
def crash(st,amp=.18,dur=2.5):
    n=int(dur*SR); t=np.arange(n)/SR; nz=np.diff(rng.standard_normal(n+1)); nz=nz-lp(nz,3)
    put(nz*np.exp(-t*1.8),st,-.2,.4,amp)
def boom(st,amp=.9,dur=3.5):
    n=int(dur*SR); t=np.arange(n)/SR; f=30+45*np.exp(-t*4); s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*1.3)
    s+=lp(rng.standard_normal(n),60)*np.exp(-t*3)*.6; put(np.tanh(s*1.4),st,0,.35,amp)
def whoosh(st,dur=.18,amp=.25):
    n=int(dur*SR); t=np.arange(n)/SR; nz=lp(rng.standard_normal(n),6); put(nz*(t/dur)**2,st-dur,0,.2,amp)
def impact(st,s=1.):
    whoosh(st,.16,.22*s); kick(st,.8*s); n=int(.4*SR); t=np.arange(n)/SR
    put(lp(rng.standard_normal(n),3)*np.exp(-t*25)*.8,st,0,.3,.5*s); put(np.sin(2*np.pi*70*t)*np.exp(-t*9),st,0,.2,.6*s)
def saw(m,n,harm=10):
    t=np.arange(n)/SR; f=hz(m); return sum(np.sin(2*np.pi*f*k*t+k)/k for k in range(1,harm))
def stab(ms,st,dur=.35,amp=.12):
    n=int((dur+.3)*SR); t=np.arange(n)/SR; s=sum(saw(m+d,n,8) for m in ms for d in (-.08,.08))/len(ms)
    e=np.exp(-t*4)*np.minimum(1,t/.005); e[int(dur*SR):]*=np.exp(-(t[int(dur*SR):]-dur)*15); put(s*e,st,0,.45,amp)
def bassn(m,st,dur,amp=.28):
    n=int(dur*SR); t=np.arange(n)/SR; s=saw(m,n,6); e=np.minimum(1,t/.004)*np.exp(-t*3); e[-300:]*=np.linspace(1,0,300); put(np.tanh(s*1.2)*e,st,0,.03,amp)
def pad(ms,st,dur,amp=.06,att=.6):
    n=int(dur*SR); t=np.arange(n)/SR; s=np.zeros(n)
    for m in ms:
        for d in (-.07,0,.07): s+=np.sin(2*np.pi*hz(m+d)*t+rng.random()*6)+.3*np.sin(4*np.pi*hz(m+d)*t)+.12*np.sin(6*np.pi*hz(m+d)*t)
    e=np.minimum(1,t/att)*np.minimum(1,(dur-t)/.5); put(s*e/len(ms),st,0,.7,amp)
def trem(m,st,dur,amp=.05):
    n=int(dur*SR); t=np.arange(n)/SR; s=saw(m,n,8)*(.6+.4*np.sin(2*np.pi*12*t))*np.minimum(1,t/dur)**1.5; put(s,st,.2,.5,amp)
def lead(m,st,dur,amp=.1):
    n=int((dur+.3)*SR); t=np.arange(n)/SR; f=hz(m)*(1+.007*np.sin(2*np.pi*5.5*t)*np.minimum(1,t/.3)); ph=2*np.pi*np.cumsum(f)/SR
    s=np.sin(ph)+.5*np.sin(2*ph)+.25*np.sin(3*ph)+.12*np.sin(4*ph); e=np.minimum(1,t/.03); ri=int(dur*SR); e[ri:]*=np.exp(-(t[ri:]-dur)*10); put(s*e,st,-.1,.55,amp)
def riser(st,dur,amp=.12):
    n=int(dur*SR); t=np.arange(n)/SR; nz=np.diff(rng.standard_normal(n+1)); put(nz*(t/dur)**3,st,0,.5,amp)
    f=200+1800*(t/dur)**2; put(np.sin(2*np.pi*np.cumsum(f)/SR)*(t/dur)**2*.3,st,0,.5,amp)


def heart(st,amp=.5):
    for o,a in ((0,1),(.18,.6)):
        n=int(.3*SR); t=np.arange(n)/SR; put(np.sin(2*np.pi*(48+30*np.exp(-t*30))*t)*np.exp(-t*12)*a,st+o,0,.1,amp)
def shimmer(st,dur,amp=.05):
    n=int(dur*SR); t=np.arange(n)/SR; s=sum(np.sin(2*np.pi*hz(m)*t+k)*np.exp(-t*(1+k*.3)) for k,m in enumerate([86,89,93,98,101])); put(s*np.minimum(1,t/.05),st,0,.8,amp)
tri=lambda r,q:[r,r+(3 if q=='m' else 4),r+7]
def piano(m,st,dur=1.0,amp=.1,pan=0.):
    n=int((dur+1.2)*SR); t=np.arange(n)/SR; f=hz(m); s=np.zeros(n)
    for k in range(1,8): s+=np.sin(2*np.pi*f*k*1.0006**(k-1)*t)*np.exp(-t*(1.1+k*.8))/k**1.1
    s[:80]*=np.linspace(0,1,80); put(s,st,pan,.55,amp)
VOW={'a':[(800,1,90),(1150,.5,110),(2900,.2,170)],'e':[(400,1,70),(2000,.45,120),(2600,.25,160)],'i':[(300,1,60),(2300,.4,120),(3000,.25,160)],'o':[(450,1,70),(800,.6,90),(2830,.12,170)],'u':[(325,1,60),(700,.35,80),(2530,.08,160)]}
def voice(m,st,dur,v,amp=.16,muff=False):
    n=int((dur+.25)*SR); t=np.arange(n)/SR; vib=1+.012*np.sin(2*np.pi*5.2*t)*np.minimum(1,t/.35)
    f0=hz(m); ph=2*np.pi*np.cumsum(f0*vib)/SR; s=np.zeros(n)
    for k in range(1,int(5000/f0)):
        fk=f0*k; a=sum(g*np.exp(-((fk-F)/bw)**2/2) for F,g,bw in VOW[v])+.02/k
        if muff: a*=np.exp(-fk/700)
        s+=np.sin(k*ph)*a
    s+=lp(rng.standard_normal(n),4)*.03*np.exp(-t*30)
    e=np.minimum(1,t/.06)*np.clip((dur+.25-t)/.25,0,1); s=s*e/ (np.abs(s).max()+1e-9)
    put(s,st,0,.5,amp); put(s*.35,st+BEAT*.75,-.4,.6,amp*.6)  # echo
def strings(ms,st,dur,amp=.05):
    n=int(dur*SR); t=np.arange(n)/SR; s=sum(saw(m+d,n,12) for m in ms for d in (-.1,.1))/len(ms)
    s=lp(s,8); e=np.minimum(1,t/.4)*np.minimum(1,(dur-t)/.4); put(s*e,st,0,.6,amp)
def clap(st,amp=.35):
    n=int(.3*SR); t=np.arange(n)/SR; nz=np.diff(rng.standard_normal(n+1)); e=np.exp(-t*30)+.5*np.exp(-((t-.012)*300)**2)
    put(nz*e,st,0,.5,amp)
def splashs(st,amp=.5):
    n=int(1.4*SR); t=np.arange(n)/SR; nz=rng.standard_normal(n); put(lp(nz,2)*np.exp(-t*4)*np.minimum(1,t/.01),st,0,.4,amp); put(np.sin(2*np.pi*(90-40*t)*t)*np.exp(-t*8),st,0,.2,amp)
def roar(st,dur,amp=.12):
    n=int(dur*SR); t=np.arange(n)/SR; nz=lp(rng.standard_normal(n),30); e=np.minimum(1,t/.8)*np.minimum(1,(dur-t)/1.0)*(1+.3*np.sin(2*np.pi*.7*t)); put(nz*e,st,0,.5,amp)
PROG=[(50,'m'),(46,'M'),(41,'M'),(48,'M')]
def chord(bar): r,q=PROG[bar%4]; return r,q
# --- piano arps + pad all through
for bar in range(12):
    r,q=chord(bar); bs=bar*4; ms=tri(r+12,q)
    pv=.07 if bar<2 or bar>=10 else .055
    if 7<=bar<8: pv=.04
    arp=[ms[0],ms[1],ms[2],ms[1]+12,ms[2],ms[1],ms[0]+12,ms[2]]
    for k,m in enumerate(arp): piano(m,Bt(bs+k*.5),.6,pv*(1.2 if k==0 else 1),(.25 if k%2 else -.25))
    piano(r,Bt(bs),3.0,.08); piano(r-12,Bt(bs),3.0,.05)
    pad([x+12 for x in tri(r,q)],Bt(bs),Bt(4)+.3,.05 if bar<2 else .07,.8)
# --- light beat 8-19
for b in range(8,19): kick(Bt(b),.35 if b%2==0 else .2); hat(Bt(b+.5),.03)
for b in (10,12,15,16.8,17.4): clap(Bt(b),.18)
riser(Bt(17),Bt(2.6),.16); whoosh(Bt(9.0),.4,.2); whoosh(Bt(19.5),.5,.25)
# --- storm drop 20-25
boom(Bt(20),1.0,3.5); crash(Bt(20),.2,3)
roar(Bt(19.6),Bt(5.4),.14)
for b in range(20,25):
    kick(Bt(b),.9)
    if b%2==1: snare(Bt(b),.5)
    for k in range(4): hat(Bt(b+k*.25),.035 if k%2 else .05)
for bar in (5,):
    r,q=chord(bar)
    for e8 in range(8): bassn(r-12,Bt(20+e8*.5),BEAT*.45,.22)
for e8 in range(8): bassn(chord(6)[0]-12,Bt(24+e8*.5),BEAT*.45,.18)
strings([62,65,69,74],Bt(20),Bt(5),.05)
tom(Bt(22.5),48,.4); tom(Bt(22.75),45,.45); crash(Bt(23.3),.15,2)
# --- sunset half-time 25-31
crash(Bt(25),.12,3)
for b in (25,27,29): kick(Bt(b),.7); snare(Bt(b+1),.35)
for k in range(24): hat(Bt(25+k*.25),.02)
strings([65,69,72,77],Bt(25),Bt(6),.045); shimmer(Bt(27.3),3,.05)
for e8 in range(4): bassn(41-12+12,Bt(25+e8*1.5),BEAT*1.2,.15)
riser(Bt(29.5),Bt(1.8),.12); impact(Bt(30),.6)
splashs(Bt(31.35),.55)
# --- underwater 31.4-33 : deep boom + muffled
boom(Bt(32),.45,3); heart(Bt(32.5),.35)
# --- pool 33-36
whoosh(Bt(33),.5,.25); splashs(Bt(34.3),.45)
for b in (33,34,35): kick(Bt(b),.4); hat(Bt(b+.5),.03)
# --- climax 36-41
crash(Bt(36),.18,3); boom(Bt(36),.7,2.5)
for b in range(36,41):
    kick(Bt(b),.8); hat(Bt(b+.5),.04)
    if b%2==1: snare(Bt(b),.45)
strings([62,65,69,74,77],Bt(36),Bt(5.5),.06); impact(Bt(38),.8); crash(Bt(38),.2,3)
for e8 in range(10): bassn(chord(9)[0]-12,Bt(36+e8*.5),BEAT*.45,.18)
# --- outro 41-48
for b in (41,43): kick(Bt(b),.4)
whoosh(Bt(45.5),.5,.25); shimmer(Bt(45.5),2.5,.04)
# --- voice
MEL=[(1.0,69,.45,'i'),(1.5,67,1.2,'a'),(3.0,65,1.6,'i'),(5.0,64,.45,'i'),(5.5,65,1.3,'o'),(7.0,62,.5,'a'),(7.5,69,1.8,'e'),
 (10,69,.5,'i'),(10.5,72,1.3,'o'),(12,74,.5,'o'),(12.5,72,.5,'e'),(13,69,1.4,'e'),(15,67,.5,'e'),(15.5,65,1.0,'e'),(16.8,64,.5,'u'),(17.4,65,1.8,'o'),
 (20,74,.9,'e'),(21,72,.5,'a'),(21.5,74,1.5,'a'),(23.3,72,.6,'u'),(24,69,1.4,'a'),(26,69,.5,'a'),(26.5,72,1.0,'e'),(27.3,74,.5,'a'),(27.8,76,1.4,'a'),
 (29,77,.9,'e'),(30,74,2.0,'o'),(32,62,.5,'i'),(32.5,60,1.0,'u'),(33.5,65,.5,'a'),(34,64,1.8,'i'),(36,69,.5,'a'),(36.5,72,.5,'u'),(37,74,.9,'a'),(38,77,2.5,'e'),
 (41,74,1.0,'e'),(42.4,72,.5,'i'),(42.9,69,.5,'i'),(43.4,65,2.5,'o')]
for b,m,d,v in MEL: voice(m,Bt(b),Bt(d),v,.17,muff=(31.4<b<33.2))
# muffle underwater region
g0=int(Bt(31.45)*SR); g1=int(Bt(33.0)*SR)
for c in range(2):
    seg=out[g0:g1,c].copy(); sm=lp(lp(seg,40),40); out[g0:g1,c]=sm*1.0
    seg=rv[g0:g1,c].copy(); rv[g0:g1,c]=lp(lp(seg,40),40)*1.0
irn=int(2.8*SR); ti=np.arange(irn)/SR
for c in range(2):
    ir=rng.standard_normal(irn)*np.exp(-ti*2.2); ir[:int(.02*SR)]=0; ir/=np.sqrt((ir**2).sum())
    L=1<<int(np.ceil(np.log2(N+irn))); out[:,c]+=np.fft.irfft(np.fft.rfft(rv[:,c],L)*np.fft.rfft(ir,L),L)[:N]*.75
f=int(.05*SR); out[:f]*=np.linspace(0,1,f)[:,None]; out[-int(.4*SR):]*=np.linspace(1,0,int(.4*SR))[:,None]
out=np.tanh(out*1.7)/np.tanh(1.7); out/=np.abs(out).max()/0.9
w=wave.open('/tmp/claude-0/s/801885956230/scratchpad/aud/vox.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
print(' '.join('%d:%.2f'%(b,np.sqrt((out[int(Bt(b)*SR):int(Bt(b+2)*SR)]**2).mean())) for b in range(0,48,2)))
