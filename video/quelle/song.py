import numpy as np, wave
SR=44100; BPM=112; BEAT=60/BPM; BAR=4*BEAT
D=20*BAR+0.6; N=int(SR*D)
out=np.zeros((N,2)); rv=np.zeros((N,2))  # dry, reverb send
rng=np.random.default_rng(3)
hz=lambda m:440*2**((m-69)/12)
def put(sig,start,pan=0.,send=.3,amp=1.):
    s=int(start*SR); 
    if s>=N: return
    e=min(N,s+len(sig)); x=sig[:e-s]*amp; l=np.sqrt(.5-pan/2); r=np.sqrt(.5+pan/2)
    out[s:e,0]+=x*l; out[s:e,1]+=x*r; rv[s:e,0]+=x*l*send; rv[s:e,1]+=x*r*send
def piano(m,st,dur=1.2,amp=.12,pan=0.):
    n=int((dur+.8)*SR); t=np.arange(n)/SR; f=hz(m); s=np.zeros(n)
    for k in range(1,7): s+=np.sin(2*np.pi*f*k*1.0007**(k-1)*t)*np.exp(-t*(1.6+k*.9))/k
    s[:120]*=np.linspace(0,1,120); rel=np.ones(n); ri=int(dur*SR); rel[ri:]=np.exp(-(t[ri:]-dur)*9); put(s*rel,st,pan,.45,amp)
def kick(st,amp=.9):
    n=int(.45*SR); t=np.arange(n)/SR; f=45+80*np.exp(-t*28); s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7)
    s+=rng.standard_normal(n)*np.exp(-t*90)*.15; put(s,st,0,.05,amp)
def clap(st,amp=.25):
    n=int(.3*SR); t=np.arange(n)/SR; nz=rng.standard_normal(n); nz=np.diff(nz,prepend=0)
    e=np.exp(-t*22)+.6*np.exp(-np.maximum(t-.012,0)*30)*(t>.012); put(nz*e*.5,st,.05,.5,amp)
def hat(st,amp=.06,pan=.3):
    n=int(.06*SR); t=np.arange(n)/SR; nz=np.diff(rng.standard_normal(n),prepend=0); put(nz*np.exp(-t*70),st,pan,.1,amp)
def bass(m,st,dur,amp=.22):
    n=int(dur*SR); t=np.arange(n)/SR; f=hz(m); s=sum(np.sin(2*np.pi*f*k*t)/k*(.7**k) for k in range(1,6))
    e=np.minimum(1,t/.01)*np.exp(-t*1.2); e[-600:]*=np.linspace(1,0,600); put(s*e,st,0,.05,amp)
def lead(m,st,dur,amp=.1,pan=-.1):
    n=int((dur+.4)*SR); t=np.arange(n)/SR; f=hz(m)*(1+.006*np.sin(2*np.pi*5*t)*np.minimum(1,t/.4))
    ph=2*np.pi*np.cumsum(f)/SR; s=np.sin(ph)+.35*np.sin(2*ph)+.12*np.sin(3*ph)
    e=np.minimum(1,t/.06); ri=int(dur*SR); e[ri:]*=np.exp(-(t[ri:]-dur)*8); put(s*e,st,pan,.6,amp)
def pad(ms,st,dur,amp=.05):
    n=int(dur*SR); t=np.arange(n)/SR; s=np.zeros(n)
    for m in ms:
        for d in (-.08,0,.08): s+=np.sin(2*np.pi*hz(m+d)*t+rng.random()*6)+.25*np.sin(4*np.pi*hz(m+d)*t)
    e=np.minimum(1,t/.8)*np.minimum(1,(dur-t)/.6); put(s*e/len(ms),st,0,.7,amp)
def swell(st,dur,amp=.06):
    n=int(dur*SR); t=np.arange(n)/SR; nz=np.convolve(rng.standard_normal(n),np.ones(25)/25,'same'); put(nz*(t/dur)**3,st,0,.6,amp)
def boom(st,amp=.6):
    n=int(3*SR); t=np.arange(n)/SR; f=34+30*np.exp(-t*3); put(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*1.6),st,0,.3,amp)

# chords (root midi, quality)  D minor
CH=[(50,'m'),(46,'M'),(53,'M'),(48,'M'),(55,'m'),(46,'M'),(45,'M')]
tri=lambda r,q:[r,r+(3 if q=='m' else 4),r+7]
B=lambda b,beat=0: b*BAR+beat*BEAT
def arp(r,q,bar,amp=.1,oct=12):
    c=tri(r,q); pat=[c[0]+oct,c[2]+oct,c[0]+12+oct,c[1]+12+oct,c[2]+12+oct,c[1]+12+oct,c[0]+12+oct,c[2]+oct]
    for k,m in enumerate(pat): piano(m,B(bar,k*.5),.5,amp*(1.15 if k==0 else 1),pan=(-.25 if k%2 else .25))
# intro
for b in (0,1): arp(50,'m',b,.08)
pad([50,57,62,65],0,2*BAR+.3,.04); swell(B(1),BAR,.05)
# verses
mel=[[69,67,65,64],[65,64,62,62],[69,67,65,67],[67,65,64,67],[70,69,67,65],[65,67,69,72],[69,68,69,73]]
for i,(r,q) in enumerate(CH):
    b=2+2*i; still=(i==6)
    for k in (0,1): arp(r,q,b+k,.09 if not still else .07)
    pad([x+12 for x in tri(r,q)]+[r+24],B(b),2*BAR,.05 if not still else .04)
    if not still:
        bass(r-12,B(b),BEAT*2.0); bass(r-12,B(b,2.5),BEAT*1.5); bass(r-12,B(b+1),BEAT*2.0); bass(r-12,B(b+1,2.5),BEAT*1.5)
        for k in (0,1):
            for bt in (0,2) if i<5 else (0,1,2,3): kick(B(b+k,bt),.75 if i<5 else .85)
            if i>=3:
                for bt in (1,3): clap(B(b+k,bt),.22)
            if i>=4:
                for e8 in range(8): hat(B(b+k,e8*.5),.05 if e8%2 else .03)
    # vocal-like lead on the second line (the CAPS line)
    m=mel[i]
    for k,note in enumerate(m[:3]): lead(note,B(b+1,k*.5+ .0),BEAT*.45 if k<2 else BEAT*2.4,.085)
    lead(m[3],B(b+1,3.5),BEAT*.6,.07)
    boom(B(b+1),.35 if not still else .25)
    if i==5: swell(B(b+1),BAR,.07)
# Sunday: candle blown -> silence at ~beat 3.3 of bar 15 handled by gating below
# final (bars 16-17): full
fin=[(50,'m'),(46,'M')]
for k,(r,q) in enumerate(fin):
    b=16+k; arp(r,q,b,.1)
    pad([x+12 for x in tri(r,q)]+[r+19,r+24],B(b),BAR+.2,.07)
    bass(r-12,B(b),BEAT*2); bass(r-12,B(b,2),BEAT*2)
    for bt in range(4): kick(B(b,bt),.9)
    for bt in (1,3): clap(B(b,bt),.25)
    for e8 in range(8): hat(B(b,e8*.5),.05)
boom(B(16),.7)
for k,note in enumerate([74,72,69,72,74,77,76,74]): lead(note,B(16,k),BEAT*.9,.08)
# outro (bars 18-19): lonely piano
for k,m in enumerate([62,65,69,74,69,65,62,57]): piano(m,B(18,k),.9,.09)
pad([50,57,62],B(18),2*BAR+.6,.035); boom(B(18),.4)
# gate: everything cut at the candle blow-out (bar 15 ~ 0.8) until bar 16
g0=int((B(15)+.8*BAR)*SR); g1=int(B(16)*SR)
gate=np.ones(N); gate[g0:g1]=np.linspace(1,0,g1-g0)**3
out*=gate[:,None]; rv*=gate[:,None]
# reverb
irn=int(2.8*SR); ti=np.arange(irn)/SR
for c in range(2):
    ir=rng.standard_normal(irn)*np.exp(-ti*2.3); ir[:int(.018*SR)]=0; ir/=np.sqrt((ir**2).sum())
    L=1<<int(np.ceil(np.log2(N+irn))); out[:,c]+=np.fft.irfft(np.fft.rfft(rv[:,c],L)*np.fft.rfft(ir,L),L)[:N]*.9
out[:int(.05*SR)]*=np.linspace(0,1,int(.05*SR))[:,None]; out[-int(.8*SR):]*=np.linspace(1,0,int(.8*SR))[:,None]
out=np.tanh(out*1.6)/np.tanh(1.6); out/=np.abs(out).max()/0.9
w=wave.open('/tmp/claude-0/s/801885956230/scratchpad/aud/song.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
print('ok', D)
