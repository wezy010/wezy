import numpy as np, wave
SR=44100; BPM=90; BEAT=60/BPM
D=44*BEAT; N=int(SR*D)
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
def rhodes(ms,st,dur,amp=.07,pan=0.):
    for i,m in enumerate(ms):
        n=int((dur+1.0)*SR); t=np.arange(n)/SR; f=hz(m); trem=1+.25*np.sin(2*np.pi*4.5*t)
        s=(np.sin(2*np.pi*f*t+.8*np.sin(2*np.pi*f*t)*np.exp(-t*3))+.25*np.sin(2*np.pi*2*f*t)*np.exp(-t*2))*np.exp(-t*.9)*trem
        s[:150]*=np.linspace(0,1,150); r=int(dur*SR); s[r:]*=np.exp(-np.arange(n-r)/SR*6)
        put(s,st+i*.012,pan+(i-1.5)*.15,.45,amp/len(ms)*2)
def pluck(m,st,amp=.05,pan=0.):
    n=int(.9*SR); t=np.arange(n)/SR; s=saw(m,n,10)*np.exp(-t*7); s=lp(s,3); put(s,st,pan,.5,amp)
def sub(m,st,dur,amp=.22):
    n=int(dur*SR); t=np.arange(n)/SR; s=np.sin(2*np.pi*hz(m)*t)+.15*np.sin(4*np.pi*hz(m)*t); e=np.minimum(1,t/.01)*np.minimum(1,(dur-t)/.08); put(s*e,st,0,.05,amp)
def lkick(st,amp=.7):
    n=int(.4*SR); t=np.arange(n)/SR; f=45+80*np.exp(-t*35); put(np.tanh(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7)*1.6),st,0,.03,amp)
def lsnare(st,amp=.3):
    n=int(.3*SR); t=np.arange(n)/SR; nz=lp(rng.standard_normal(n),3); put(nz*np.exp(-t*16)+np.sin(2*np.pi*200*t)*np.exp(-t*30)*.5,st,.05,.4,amp)
def neon(st,amp=.18):
    n=int(.7*SR); t=np.arange(n)/SR; buzz=np.sign(np.sin(2*np.pi*120*t))*.3+np.sin(2*np.pi*240*t)*.3
    flick=(np.sin(t*97*BEAT*1.0)>0.1).astype(float); flick[int(.35*SR):]=1; e=np.exp(-t*3.5)*flick
    put(lp(buzz*e,4),st,.1,.2,amp); click(st,.15)
def click(st,amp=.2): n=int(.04*SR); t=np.arange(n)/SR; put(np.diff(rng.standard_normal(n+1))*np.exp(-t*160),st,0,.3,amp)
def leadn(m,st,dur,amp=.06):
    n=int((dur+.4)*SR); t=np.arange(n)/SR; f=hz(m)*(1+.005*np.sin(2*np.pi*5*t)*np.minimum(1,t/.4)); ph=2*np.pi*np.cumsum(f)/SR
    s=np.sin(ph)+.3*np.sin(2*ph)+.12*np.sin(3*ph); e=np.minimum(1,t/.04); r=int(dur*SR); e[r:]*=np.exp(-(t[r:]-dur)*6); put(s*e,st,-.1,.6,amp)
# rain ambience + vinyl
n=N; t=np.arange(n)/SR; rainn=lp(rng.standard_normal(n),2)-lp(rng.standard_normal(n),40); fade=np.clip(1-(t-Bt(36))/Bt(6),0.15,1)
put(rainn*.5*fade*np.minimum(1,t/1.0),0,0,.1,.10)
crk=np.zeros(n); idx=rng.integers(0,n,int(29*9)); crk[idx]=rng.standard_normal(len(idx)); put(lp(crk,2),0,0,0,.25)
# chords: Fmaj7 Em7 Dm7 Cmaj7 (per bar)
CH=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]]; ROOT=[41,40,38,36]
for bar in range(11):
    bs=bar*4; ch=CH[bar%4]
    rhodes(ch,Bt(bs),Bt(3.6),.2 if bar<2 else .14); rhodes([ch[1]+12,ch[3]+12],Bt(bs+2.5),Bt(1.2),.07,.3)
    if bar>=2: sub(ROOT[bar%4],Bt(bs),Bt(1.5),.2); sub(ROOT[bar%4],Bt(bs+2.5),Bt(1.2),.16)
    if 2<=bar<9 or bar>=9:
        sw=.08
        for b in (0,2.5): lkick(Bt(bs+b),.6 if bar<7 else .75)
        for b in (1,3): lsnare(Bt(bs+b),.24 if bar<7 else .3)
        for k in range(8): hat(Bt(bs+k*.5+(sw if k%2 else 0)),.022 if k%2 else .03)
    if bar>=4:
        arp=[ch[0]+12,ch[1]+12,ch[2]+12,ch[3]+12,ch[2]+12,ch[1]+12]
        for k in range(8): pluck(arp[k%6]+ (12 if bar>=7 and k%4==3 else 0),Bt(bs+k*.5),.03 if bar<7 else .045,(-.4 if k%2 else .4))
for b in (4,6): lkick(Bt(b),.35)
sub(41,Bt(4),Bt(3.8),.12)
# door swell
pad([60,64,67,72],Bt(23),Bt(5),.05,1.2); shimmer(Bt(23.4),2.5,.03)
# build 28-36
riser(Bt(32),Bt(4),.13)
for k in range(8): lsnare(Bt(34+k*.25),.08+.03*k)
# drop 36 + lead
boom(Bt(36),.7,3); crash(Bt(36),.12,3); pad([65,69,72,76],Bt(36),Bt(7.5),.06,.3)
for b,m,d in [(36.5,72,1),(37.5,76,.5),(38,74,1.5),(40,72,1),(41,69,.5),(41.5,72,2.5)]: leadn(m,Bt(b),Bt(d),.05)
# sfx: neon flickers, car, door
for b in (1.0,1.6,9.0,17.0,23.5,29.0,36.5): neon(Bt(b),.12)
whoosh(Bt(5.2),1.6,.14); whoosh(Bt(30.5),1.4,.12)
n2=int(.8*SR); t2=np.arange(n2)/SR; put(np.sin(2*np.pi*(180+40*np.sin(t2*20))*t2)*np.exp(-t2*4)*.2,Bt(23),-.3,.3,.4)
irn=int(2.4*SR); ti=np.arange(irn)/SR
for c in range(2):
    ir=rng.standard_normal(irn)*np.exp(-ti*2.6); ir[:int(.02*SR)]=0; ir/=np.sqrt((ir**2).sum())
    L=1<<int(np.ceil(np.log2(N+irn))); out[:,c]+=np.fft.irfft(np.fft.rfft(rv[:,c],L)*np.fft.rfft(ir,L),L)[:N]*.7
# gentle lo-fi lowpass on whole mix before the drop, open after
cut=int(Bt(36)*SR)
for c in range(2): out[:cut,c]=out[:cut,c]*.55+lp(out[:cut,c],5)*.45
f=int(.6*SR); out[:f]*=np.linspace(0,1,f)[:,None]; g=int(Bt(1.3)*SR); out[-g:]*=np.linspace(1,0,g)[:,None]
out=np.tanh(out*1.6)/np.tanh(1.6); out/=np.abs(out).max()/0.9
w=wave.open('/tmp/claude-0/s/801885956230/scratchpad/aud/city.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
print(' '.join('%d:%.2f'%(b,np.sqrt((out[int(Bt(b)*SR):int(Bt(b+2)*SR)]**2).mean())) for b in range(0,44,2)))
