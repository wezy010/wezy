import numpy as np, wave
SR=44100; BPM=128; BEAT=60/BPM
D=60*BEAT+0.6; N=int(SR*D)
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

tri=lambda r,q:[r,r+(3 if q=='m' else 4),r+7]
PROG=[(50,'m'),(46,'M'),(48,'M'),(45,'M')]
OST=[0,0,3,0,5,0,3,-1]  # bass ostinato (semitones over root, 8ths)
def groove(b0,b1,full=True,lead_on=False):
    for bar in range(int(b0)//4,int(b1)//4):
        r,q=PROG[bar%4]; bs=bar*4
        stab([x+12 for x in tri(r,q)],Bt(bs),.3,.1); stab([x+12 for x in tri(r,q)],Bt(bs+1.5),.2,.07)
        pad([x+12 for x in tri(r,q)]+[r+24],Bt(bs),4*BEAT,.04,.2)
        for e8 in range(8): bassn(r-12+OST[e8]*(1 if q=='m' else 0),Bt(bs+e8*.5),BEAT*.45,.24)
        for bt in range(4): kick(Bt(bs+bt),.85)
        for bt in (1,3): snare(Bt(bs+bt),.45)
        if full:
            for e8 in range(8): hat(Bt(bs+e8*.5),.05 if e8%2 else .03)
        if bar%2==1: tom(Bt(bs+3),50,.35); tom(Bt(bs+3.5),45,.4)


def piano(m,st,dur=1.0,amp=.1,pan=0.):
    n=int((dur+.8)*SR); t=np.arange(n)/SR; f=hz(m); s=np.zeros(n)
    for k in range(1,7): s+=np.sin(2*np.pi*f*k*1.0007**(k-1)*t)*np.exp(-t*(1.6+k*.9))/k
    s[:100]*=np.linspace(0,1,100); put(s,st,pan,.5,amp)
def clack(st,amp=.3,pan=0.):
    n=int(.25*SR); t=np.arange(n)/SR; s=(np.sin(2*np.pi*2100*t)*.5+np.sin(2*np.pi*3400*t)*.3+np.sin(2*np.pi*900*t)*.6)*np.exp(-t*60)+np.diff(rng.standard_normal(n+1))*np.exp(-t*120)*.4
    put(s,st,pan,.35,amp)
def press(st,amp=.2): n=int(.12*SR); t=np.arange(n)/SR; put((np.sin(2*np.pi*1300*t)+lp(rng.standard_normal(n),3))*np.exp(-t*70),st,.1,.2,amp)
def tick(st,amp=.04): n=int(.03*SR); t=np.arange(n)/SR; put(np.sin(2*np.pi*3000*t)*np.exp(-t*220),st,.3,.1,amp)
def click(st,amp=.25): n=int(.05*SR); t=np.arange(n)/SR; put(np.diff(rng.standard_normal(n+1))*np.exp(-t*150),st,0,.4,amp)
def heart(st,amp=.5):
    for o,a in ((0,1),(.18,.6)):
        n=int(.3*SR); t=np.arange(n)/SR; put(np.sin(2*np.pi*(48+30*np.exp(-t*30))*t)*np.exp(-t*12)*a,st+o,0,.1,amp)
def shimmer(st,dur,amp=.05):
    n=int(dur*SR); t=np.arange(n)/SR; s=sum(np.sin(2*np.pi*hz(m)*t+k)*np.exp(-t*(1+k*.3)) for k,m in enumerate([86,90,93,98,102])); put(s*np.minimum(1,t/.05),st,0,.8,amp)
moves=[(8.6,1),(10.6,1),(14.4,0),(16.6,1),(18.6,1),(24,0),(25,1),(26,0),(27,1),(28,0),(29,1),(30,0),(31,1)]
for mb,sd in moves: clack(Bt(mb),.3,.3 if sd else -.3); press(Bt(mb+.12),.18)
caps=[10.6,18.6,24,26,27,30]
for mb in caps: n=int(.6*SR); t=np.arange(n)/SR; put(np.sin(2*np.pi*(300-200*t)*t)*np.exp(-t*6)*.3,Bt(mb)+.1,0,.4,.3); clack(Bt(mb)+.42,.18,.5); clack(Bt(mb)+.55,.1,.6)
# lamp switch on
click(Bt(.75),.35); n=int(.6*SR); t=np.arange(n)/SR; put(np.sin(2*np.pi*120*t)*np.exp(-t*4)*.15,Bt(.75),0,.3,.5)
# 1-8 calm minor
pad([38,45,50,53],Bt(1),Bt(7.2),.13,1.0); [kick(Bt(b),.35) for b in range(2,8,2)]
for k,m in enumerate([62,65,69,67,65,64,62,57]): piano(m,Bt(1+k*.875),.9,.1)
for b in range(1,20): tick(Bt(b),.035)
# 8-20 doubt dominates
for bar,(r,q) in enumerate([(46,'M'),(41,'M'),(43,'m'),(45,'M'),(46,'M'),(41,'M')]):
    bs=8+bar*2; pad([x+12 for x in tri(r,q)],Bt(bs),Bt(2.1),.06,.3)
    for e8 in range(4): bassn(r-12,Bt(bs+e8*.5),BEAT*.4,.16)
    kick(Bt(bs),.6); kick(Bt(bs+1),.4); hat(Bt(bs+.5),.03); hat(Bt(bs+1.5),.03)
for b in range(8,20): tick(Bt(b+.5),.025)
# 20-23.6 silence + heartbeat
for b in (20,21.5,23): heart(Bt(b),.45)
pad([50,57],Bt(20),Bt(3.6),.04,1.0)
riser(Bt(22.4),Bt(1.6),.14)
# 24-32 drive
boom(Bt(24),.8,2); crash(Bt(24),.18)
groove(24,32)
for k in range(32): hat(Bt(24+k*.25),.025)
for k,m in enumerate([74,77,79,81,79,77,81,84]): lead(m,Bt(24+k),BEAT*.5,.06)
# 32-35.8 tension
pad([37,44,49,52],Bt(32),Bt(3.8),.08,.3)
for k in range(32): tick(Bt(32+k*.125),.03+.03*k/32)
for k in range(16): trem(61+k%3,Bt(32+k*.24),Bt(.24),.02)
riser(Bt(33.5),Bt(2.3),.15)
for b in range(32,36): kick(Bt(b),.6)
# final move + slow motion
fadeall=np.ones(N); g0=int(Bt(35.85)*SR); g1=int(Bt(38.2)*SR)
seg=np.full(g1-g0,.12); seg[:int(.06*SR)]=np.linspace(1,.12,int(.06*SR)); seg[-int(.3*SR):]=np.linspace(.12,1,int(.3*SR)); fadeall[g0:g1]=seg
out*=fadeall[:,None]; rv*=fadeall[:,None]
whoosh(Bt(35.8),.6,.25); clack(Bt(35.8),.45)
impact(Bt(37.15),1.2); boom(Bt(37.15),1.0,4.5); clack(Bt(37.15),.5); clack(Bt(37.15)+.12,.2)
shimmer(Bt(37.7),3,.05)
# 41-54 reveal: warm major
for bar,(r,q) in enumerate([(50,'M'),(55,'M'),(47,'m'),(52,'M')]):
    bs=41+bar*3.25; pad([x+12 for x in tri(r,q)]+[r+24],Bt(bs),Bt(3.4),.15,.5); bassn(r-12,Bt(bs),Bt(3.1),.25)
    if bs>=46: kick(Bt(bs),.55); snare(Bt(bs+2),.25)
for k,m in enumerate([74,76,78,81,78,76,74,73,74,78,81,83]): piano(m,Bt(41.5+k),1.0,.1)
for i in range(26): click(Bt(41.6+i*.12),.06)
riser(Bt(52.3),Bt(2),.12)
# title
boom(Bt(54.3),1.0,5); crash(Bt(54.3),.18,4); pad([50,57,62,66,69],Bt(54.3),Bt(5.7)+.6,.1,.05); stab([62,66,69,74],Bt(54.3),.8,.12); clack(Bt(54.3),.4)
for k,m in enumerate([74,78,81]): piano(m+12,Bt(55.3+k),1.2,.05)
irn=int(2.6*SR); ti=np.arange(irn)/SR
for c in range(2):
    ir=rng.standard_normal(irn)*np.exp(-ti*2.4); ir[:int(.015*SR)]=0; ir/=np.sqrt((ir**2).sum())
    L=1<<int(np.ceil(np.log2(N+irn))); out[:,c]+=np.fft.irfft(np.fft.rfft(rv[:,c],L)*np.fft.rfft(ir,L),L)[:N]*.8
out[-int(.8*SR):]*=np.linspace(1,0,int(.8*SR))[:,None]
out=np.tanh(out*1.8)/np.tanh(1.8); out/=np.abs(out).max()/0.9
w=wave.open('/tmp/claude-0/s/801885956230/scratchpad/aud/chess.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
print(' '.join('%d:%.2f'%(b,np.sqrt((out[int(Bt(b)*SR):int(Bt(b+2)*SR)]**2).mean())) for b in range(0,60,2)))
