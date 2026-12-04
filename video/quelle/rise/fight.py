import numpy as np, wave
SR=44100; BPM=128; BEAT=60/BPM
D=72*BEAT+0.6; N=int(SR*D)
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
# intro 0-16
pad([38,45,50,53],0,Bt(16),.07,2.0)
for e8 in range(32): bassn(38,Bt(e8*.5),BEAT*.3,.12*(0.4+0.6*e8/32))
for b in range(8,16,2): kick(Bt(b),.55)
trem(62,Bt(10),Bt(5.8),.05); trem(65,Bt(12),Bt(3.8),.04)
riser(Bt(13),Bt(2.8),.1)
# drop 16
boom(Bt(16),1.0); crash(Bt(16),.22)
groove(16,32)
# break 32-40 (hero falls)
boom(Bt(32.25),.5); n=int(Bt(7.5)*SR); t=np.arange(n)/SR; put(np.sin(2*np.pi*3800*t)*np.exp(-t*.35)*.02,Bt(32.3),0,.1)
pad([38,45,50],Bt(32.3),Bt(7.7),.035,.8)
for b in (34,36,37,38,38.5,39,39.25,39.5,39.75): kick(Bt(b),.35+.05*(b-34))
riser(Bt(38),Bt(2),.12)
# drop 2 at 40
boom(Bt(40),1.0); crash(Bt(40),.24)
groove(40,48,lead_on=True)
mel=[74,72,74,77,76,74,72,69]
for k,m in enumerate(mel[:6]): lead(m,Bt(40+k*.75),BEAT*.6,.08)
# 46-48 breath
pad([50,57,62],Bt(46),Bt(2),.05,.3); trem(74,Bt(46),Bt(2),.05); riser(Bt(46.5),Bt(1.5),.12)
# 48-54 mirror fight
boom(Bt(48),.9); crash(Bt(48),.2)
groove(48,56)
for k,m in enumerate([74,77,81,79,77,76,74,72]): lead(m,Bt(48+k*.75),BEAT*.6,.08)
# gate the groove after the final hit
g0=int(Bt(54.4)*SR); g1=int(Bt(56)*SR)
fade=np.ones(N); fade[g0:g1]=np.concatenate([np.linspace(1,0,int(.12*SR)),np.zeros(g1-g0-int(.12*SR))]); out*=fade[:,None]; rv*=fade[:,None]
boom(Bt(54),1.0); crash(Bt(54),.25)
h0=int(Bt(46)*SR); h1=int(Bt(48)*SR); fade2=np.ones(N); fade2[h0:h1]=np.concatenate([np.linspace(1,.15,int(.1*SR)),np.full(h1-h0-int(.1*SR),.15)]); out*=fade2[:,None]; rv*=fade2[:,None]
pad([50,57,62],Bt(46),Bt(2),.06,.3); trem(74,Bt(46),Bt(2),.06); riser(Bt(46.5),Bt(1.5),.14)
# finale 56-64: half-time epic
for bar,(r,q) in enumerate([(50,'m'),(46,'M')]):
    bs=56+bar*4; pad([x+12 for x in tri(r,q)]+[r+19,r+24],Bt(bs),Bt(4.2),.1,.4); pad(tri(r-12,q),Bt(bs),Bt(4.2),.06,.4)
    kick(Bt(bs),.9); snare(Bt(bs+2),.55); kick(Bt(bs+2.5),.6); tom(Bt(bs+3),48,.4); tom(Bt(bs+3.5),43,.45)
    bassn(r-12,Bt(bs),Bt(2),.25); bassn(r-12,Bt(bs+2),Bt(2),.25)
for k,m in enumerate([74,76,77,81,79,77,76,77]): lead(m,Bt(56+k),BEAT*.95,.09)
riser(Bt(62),Bt(2),.12)
# title 64
boom(Bt(64),1.1,5); crash(Bt(64),.25,4); pad([50,57,62,65,69],Bt(64),Bt(8)+.6,.1,.05); stab([62,65,69,74],Bt(64),.8,.14)
HITS=[(20.4,.4),(22.0,1),(24.35,.6),(26.0,1),(28.3,.5),(29.0,.6),(29.5,.6),(30.0,1),(32.22,1.3),(42.0,.6),(42.5,.6),(43.0,.7),(44.0,1.2),(48.0,1.1),(50.3,.5),(51.0,.5),(54.0,1.4)]
for hb,st in HITS: impact(Bt(hb),st)
# reverb
irn=int(2.4*SR); ti=np.arange(irn)/SR
for c in range(2):
    ir=rng.standard_normal(irn)*np.exp(-ti*2.6); ir[:int(.015*SR)]=0; ir/=np.sqrt((ir**2).sum())
    L=1<<int(np.ceil(np.log2(N+irn))); out[:,c]+=np.fft.irfft(np.fft.rfft(rv[:,c],L)*np.fft.rfft(ir,L),L)[:N]*.8
out[-int(.8*SR):]*=np.linspace(1,0,int(.8*SR))[:,None]
out=np.tanh(out*1.8)/np.tanh(1.8); out/=np.abs(out).max()/0.9
w=wave.open('/tmp/claude-0/s/801885956230/scratchpad/aud/fight.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
x=out; print(' '.join('%d:%.2f'%(b,np.sqrt((x[int(Bt(b)*SR):int(Bt(b+4)*SR)]**2).mean())) for b in range(0,72,4)))
