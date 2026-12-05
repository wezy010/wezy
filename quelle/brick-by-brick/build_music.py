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
def bell(st,m=50,amp=.25):
    n=int(4*SR); t=np.arange(n)/SR; f=hz(m); s=np.zeros(n)
    for r,a,d in [(0.5,1,.6),(1,.8,.9),(1.19,.5,1.4),(1.5,.4,1.6),(2,.35,2),(2.74,.2,3),(3.76,.12,4)]: s+=a*np.sin(2*np.pi*f*r*t)*np.exp(-t*d)
    s[:60]*=np.linspace(0,1,60); put(s,st,0,.7,amp)
def thunk(st,amp=.25,pan=0.):
    n=int(.35*SR); t=np.arange(n)/SR; nz=lp(rng.standard_normal(n),14)*np.exp(-t*30); s=np.sin(2*np.pi*(90+60*np.exp(-t*40))*t)*np.exp(-t*18)
    put(nz*1.5+s,st,pan,.2,amp)
def thunder(st,amp=.6):
    n=int(3.5*SR); t=np.arange(n)/SR; nz=lp(rng.standard_normal(n),90); crack=np.diff(rng.standard_normal(n+1))*np.exp(-t*25)*.6
    env=np.exp(-t*1.2)*(1+.5*np.sin(2*np.pi*3*t)); put(np.tanh((nz*4*env+crack)*1.2),st,0,.6,amp)
def windn(st,dur,amp=.08):
    n=int(dur*SR); t=np.arange(n)/SR; nz=rng.standard_normal(n); x=lp(nz,30)-lp(nz,200); env=np.minimum(1,t/1.0)*np.minimum(1,(dur-t)/1.0)*(0.7+0.3*np.sin(2*np.pi*.4*t))
    put(x*env*3,st,.2,.4,amp)
def creak(st,dur=1.2,amp=.12):
    n=int(dur*SR); t=np.arange(n)/SR; f=70+30*np.sin(2*np.pi*.8*t); ph=2*np.cumsum(f)*np.pi/SR; s=np.sign(np.sin(ph))*0.3*np.exp(-((t-dur/2)/(dur/2))**2*2)
    put(lp(s,6),st,-.2,.5,amp)
def cheer(st,dur,amp=.06):
    n=int(dur*SR); t=np.arange(n)/SR; nz=rng.standard_normal(n); x=lp(nz,4)-lp(nz,40)
    env=np.minimum(1,t/.6)*np.minimum(1,(dur-t)/.8)*(0.8+0.2*np.sin(2*np.pi*1.3*t)+0.1*np.sin(2*np.pi*3.7*t)); put(x*env,st,0,.8,amp)
def tick(st,amp=.05): n=int(.03*SR); t=np.arange(n)/SR; put(np.sin(2*np.pi*3200*t)*np.exp(-t*200),st,.3,.1,amp)
# block placements (same times as the video: no ramps before beat 36)
scT=[4.3+0.6*i for i in range(16)]; paT=[8.3+i*0.83 if i<19 else 24.2+(i-19)*0.29 for i in range(44)]
for x in scT: thunk(Bt(x),.22,-.4)
for x in paT: thunk(Bt(x),.2 if x<24 else .12,.4)
# 0-4 intro
pad([38,45,50,53],0,Bt(8.2),.11,1.0); kick(0,.4); kick(Bt(2),.4)
for k,m in enumerate([62,65,69,72]): piano(m,Bt(k),.9,.06)
# 4: the bell starts the contest
bell(Bt(4),50,.3); boom(Bt(4),.5,2.5)
for b in range(4,12): kick(Bt(b),.55); hat(Bt(b+.5),.03)
for b in range(4,12,2): bassn(26,Bt(b),Bt(1.8),.16)
for k,m in enumerate([74,72,69,67,69,72,74,77]): piano(m,Bt(8+k*.5),.4,.05,.25)
# 12-20 crowd cheers for shortcut
groove(12,20); cheer(Bt(12),Bt(8.2),.07)
# 20-24 patience keeps going
pad([46,53,58,62],Bt(20),Bt(4.2),.07,.4)
for b in range(20,24): kick(Bt(b),.6); bassn(34,Bt(b),Bt(.9),.16)
for k,m in enumerate([70,74,77,74,70,74,77,81]): piano(m,Bt(20+k*.5),.4,.05,.2)
# 24-32 time-lapse: ticking + rising arpeggios
for k in range(64): tick(Bt(24+k*.125),.03+.02*(k%2==0))
groove(24,32); riser(Bt(28),Bt(4),.12)
for k in range(32): m=[62,65,69,74][k%4]+(12 if k>=16 else 0); piano(m,Bt(24+k*.25),.25,.04,.3*((k%2)*2-1))
# 32-36 storm
pad([37,44,49,52],Bt(32),Bt(5),.08,.3); windn(Bt(32),Bt(9),.1)
for bb in [32.4,33.5,34.3,35.15,36.0,36.9,38.6]: thunder(Bt(bb),.45)
for b in range(32,36): kick(Bt(b),.7); snare(Bt(b+.5),.15)
for k in range(16): snare(Bt(35+k/16),.04+.2*k/16)
creak(Bt(34.5),1.4,.12); creak(Bt(36.0),Bt(1.7),.18)
# collapse 37.73: huge crash, rubble, music drops
fadeall=np.ones(N); g0=int(Bt(37.8)*SR); g1=int(Bt(41)*SR)
seg=np.full(g1-g0,.15); seg[:int(.05*SR)]=np.linspace(1,.15,int(.05*SR)); seg[-int(.4*SR):]=np.linspace(.15,1,int(.4*SR)); fadeall[g0:g1]=seg
out*=fadeall[:,None]; rv*=fadeall[:,None]
impact(Bt(37.73),1.8); boom(Bt(37.73),1.1,4); crash(Bt(37.73),.25,3)
for i in range(26): thunk(Bt(37.6)+hash(i*3.1)*1.6,.15+.15*hash(i),(hash(i*2)-.5)*1.2)
# 41-54 calm rebuild, warm major
for bar,(r,q) in enumerate([(50,'M'),(55,'M'),(52,'m'),(57,'M')]):
    bs=41+bar*3.25; pad([x+12 for x in tri(r,q)]+[r+24],Bt(bs),Bt(3.4),.13,.4); bassn(r-12,Bt(bs),Bt(3.1),.24)
    kick(Bt(bs),.6); snare(Bt(bs+2),.3)
for k,m in enumerate([74,76,78,81,78,76,74,73,74,78,81,83,81]): lead(m,Bt(41.5+k),BEAT*.9,.1)
cheer(Bt(44),Bt(9),.05); riser(Bt(52.3),Bt(2),.12)
# title
boom(Bt(54.3),1.1,5); crash(Bt(54.3),.22,4); bell(Bt(54.3),50,.25); pad([50,57,62,66,69],Bt(54.3),Bt(5.7)+.6,.1,.05); stab([62,66,69,74],Bt(54.3),.8,.12)
for k,m in enumerate([74,78,81]): piano(m+12,Bt(55.3+k),1.2,.05)
irn=int(2.6*SR); ti=np.arange(irn)/SR
for c in range(2):
    ir=rng.standard_normal(irn)*np.exp(-ti*2.4); ir[:int(.015*SR)]=0; ir/=np.sqrt((ir**2).sum())
    L=1<<int(np.ceil(np.log2(N+irn))); out[:,c]+=np.fft.irfft(np.fft.rfft(rv[:,c],L)*np.fft.rfft(ir,L),L)[:N]*.8
out[-int(.8*SR):]*=np.linspace(1,0,int(.8*SR))[:,None]
out=np.tanh(out*1.8)/np.tanh(1.8); out/=np.abs(out).max()/0.9
w=wave.open('/tmp/claude-0/s/801885956230/scratchpad/aud/build.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
print(' '.join('%d:%.2f'%(b,np.sqrt((out[int(Bt(b)*SR):int(Bt(b+2)*SR)]**2).mean())) for b in range(0,60,2)))
