import numpy as np, wave
SR=44100; BPM=128; BEAT=60/BPM
D=88*BEAT+0.6; N=int(SR*D)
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

HIT={42.0:42,42.5:42.5,43.0:43,44.0:43.737,46.3:46.3,47.0:47,49.1:49.1,54.0:54,54.5:54.417,55.0:54.737,56.8:56.8,58.0:57.737,62.05:62.05,64.3:64.3,65.0:65,66.05:66.05,68.0:68,69.0:69,70.0:69.737}
STR={42.0:.5,42.5:.5,43.0:.6,44.0:1.2,46.3:.3,47.0:.3,49.1:.8,54.0:.5,54.5:.5,55.0:1.2,56.8:.5,58.0:1.2,62.05:.8,64.3:.4,65.0:.4,66.05:.8,68.0:.7,69.0:.7,70.0:1.8}
def piano(m,st,dur=1.0,amp=.1,pan=0.):
    n=int((dur+.8)*SR); t=np.arange(n)/SR; f=hz(m); s=np.zeros(n)
    for k in range(1,7): s+=np.sin(2*np.pi*f*k*1.0007**(k-1)*t)*np.exp(-t*(1.6+k*.9))/k
    s[:100]*=np.linspace(0,1,100); put(s,st,pan,.5,amp)
# intro 0-8
pad([38,45,50,53],0,Bt(8.2),.07,2.0)
for k,m in enumerate([62,65,69,65,62,65,69,72]): piano(m,Bt(k),.9,.07)
# trait intros 8-36: each trait 4 beats, key per trait
KEYS=[(50,'M'),(46,'M'),(53,'M'),(49,'m'),(47,'m'),(45,'m'),(43,'m')]
for i,(r,q) in enumerate(KEYS):
    b=8+4*i; good=i<3; c=tri(r,q)
    pad([x+12 for x in c]+[r+24],Bt(b),Bt(4.05),.05,.3)
    for e8 in range(8): bassn(r-12,Bt(b+e8*.5),BEAT*.35,.13+.01*i)
    kick(Bt(b),.6); kick(Bt(b+2),.6 if i>2 else .45)
    for k,m in enumerate([c[0]+24,c[1]+24,c[2]+24] if good else [c[2]+12,c[1]+12,c[0]+12]): piano(m,Bt(b+k*.5),.6,.08)
    whoosh(Bt(b+2),.25,.2); boom(Bt(b+2),.55,2.0); stab([x+12 for x in c],Bt(b+2),.3,.09)
    if i>=3:
        for bt in range(4): hat(Bt(b+bt+.5),.04)
# standoff 36-40
pad([38,45,50,53],Bt(36),Bt(4),.07,.4); riser(Bt(37),Bt(3),.14)
for k in range(16): snare(Bt(38+k*.125),.08+.2*k/16)
# drop 40-49
boom(Bt(40),1.0); crash(Bt(40),.22)
groove(40,48)
for bt in range(4): kick(Bt(48+bt),.8)
for bt in (1,3): snare(Bt(48+bt),.4)
# motivation gone 49-51
pad([38,45,50],Bt(49.1),Bt(2),.05,.2); n=int(Bt(2)*SR); t=np.arange(n)/SR; put(np.sin(2*np.pi*3600*t)*np.exp(-t*.8)*.015,Bt(49.2),0,.1)
# discipline walks in 51-53: marching snare
for bt in range(8): snare(Bt(51+bt*.25*2),.25+.03*bt); kick(Bt(51+bt*.25*2),.3) if bt%2==0 else None
# fight 53-72
boom(Bt(53),.9); crash(Bt(53),.2)
groove(52,72)
# finale 72-80: major, half time
for bar,(r,q) in enumerate([(46,'M'),(48,'M')]):
    bs=72+bar*4; pad([x+12 for x in tri(r,q)]+[r+19,r+24],Bt(bs),Bt(4.2),.1,.4); pad(tri(r-12,q),Bt(bs),Bt(4.2),.06,.4)
    kick(Bt(bs),.9); snare(Bt(bs+2),.55); tom(Bt(bs+3),48,.4); tom(Bt(bs+3.5),43,.45); bassn(r-12,Bt(bs),Bt(2),.25); bassn(r-12,Bt(bs+2),Bt(2),.25)
for k,m in enumerate([74,77,79,81,79,77,79,81]): lead(m,Bt(72+k),BEAT*.95,.09)
riser(Bt(78),Bt(2),.12)
# title 80
boom(Bt(80),1.1,5); crash(Bt(80),.25,4); pad([50,57,62,66,69],Bt(80),Bt(8)+.6,.1,.05); stab([62,66,69,74],Bt(80),.8,.14)
# slow-mo gaps: after a big hit the music drops out until the next downbeat
fadeall=np.ones(N)
for sb in (44.0,55.0,58.0,70.0):
    v=HIT[sb]; g0=int(Bt(v+0.06)*SR); g1=int(Bt(np.ceil(v)+1)*SR)
    seg=np.full(g1-g0,.12); seg[:int(.05*SR)]=np.linspace(1,.12,int(.05*SR)); seg[-int(.03*SR):]=np.linspace(.12,1,int(.03*SR)); fadeall[g0:g1]=np.minimum(fadeall[g0:g1],seg)
mg0=int(Bt(49.2)*SR); mg1=int(Bt(51)*SR); fadeall[mg0:mg1]=np.minimum(fadeall[mg0:mg1],np.concatenate([np.linspace(1,.2,int(.08*SR)),np.full(mg1-mg0-int(.08*SR),.2)]))
out*=fadeall[:,None]; rv*=fadeall[:,None]
for sb,v in HIT.items():
    impact(Bt(v),STR[sb])
    if STR[sb]>=1.2: boom(Bt(v),.7,2.5); whoosh(Bt(v)+0.5,.5,.12)
# reverb
irn=int(2.4*SR); ti=np.arange(irn)/SR
for c in range(2):
    ir=rng.standard_normal(irn)*np.exp(-ti*2.6); ir[:int(.015*SR)]=0; ir/=np.sqrt((ir**2).sum())
    L=1<<int(np.ceil(np.log2(N+irn))); out[:,c]+=np.fft.irfft(np.fft.rfft(rv[:,c],L)*np.fft.rfft(ir,L),L)[:N]*.8
out[-int(.8*SR):]*=np.linspace(1,0,int(.8*SR))[:,None]
out=np.tanh(out*1.8)/np.tanh(1.8); out/=np.abs(out).max()/0.9
w=wave.open('/tmp/claude-0/s/801885956230/scratchpad/aud/traits.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
print(' '.join('%d:%.2f'%(b,np.sqrt((out[int(Bt(b)*SR):int(Bt(b+4)*SR)]**2).mean())) for b in range(0,88,4)))
