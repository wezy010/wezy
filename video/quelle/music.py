import numpy as np, wave
SR=44100; D=41.2; N=int(SR*D); t=np.arange(N)/SR
out=np.zeros((N,2))
def hz(m): return 440*2**((m-69)/12)
rng=np.random.default_rng(7)
def env(n,a,r):
    e=np.ones(n); ai=int(a*SR); ri=int(r*SR)
    e[:ai]=np.linspace(0,1,ai); e[-ri:]*=np.linspace(1,0,ri); return e
def add(sig,start,ch=(1,1)):
    s=int(start*SR); e=min(N,s+len(sig)); out[s:e,0]+=sig[:e-s]*ch[0]; out[s:e,1]+=sig[:e-s]*ch[1]
def pad(notes,start,dur,amp=.05):
    n=int(dur*SR); tt=np.arange(n)/SR; s=np.zeros(n)
    for m in notes:
        for det in (-0.06,0,0.07):
            f=hz(m+det); s+=np.sin(2*np.pi*f*tt+rng.random()*6)+.3*np.sin(4*np.pi*f*tt)
    s*=env(n,1.2,1.4)*amp/len(notes)
    lfo=1+.15*np.sin(2*np.pi*.25*tt); add(s*lfo,start,(1,.9)); add(s/lfo*.9,start,(.9,1))
def bell(m,start,amp=.18,dur=3.5):
    n=int(dur*SR); tt=np.arange(n)/SR; f=hz(m)
    s=(np.sin(2*np.pi*f*tt)+.5*np.sin(2*np.pi*2*f*tt)*np.exp(-tt*3)+.25*np.sin(2*np.pi*3.01*f*tt)*np.exp(-tt*5))*np.exp(-tt*1.6)
    s[:200]*=np.linspace(0,1,200); add(s*amp,start,(.8+rng.random()*.4,.8+rng.random()*.4))
def boom(start,amp=.5):
    n=int(2.5*SR); tt=np.arange(n)/SR; f=48*np.exp(-tt*1.5)+30
    s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*2.2); add(s*amp,start)
    nz=rng.standard_normal(n)*np.exp(-tt*8)*.03; add(np.convolve(nz,np.ones(40)/40,'same'),start)
def riser(start,dur,amp=.05):
    n=int(dur*SR); tt=np.arange(n)/SR; nz=rng.standard_normal(n)
    k=np.convolve(nz,np.ones(30)/30,'same')*(tt/dur)**2*amp; add(k,start)
T0=3.2; L=2.1
# intro
pad([45,52,57],0,T0+0.6,.06); bell(69,0.5,.12); bell(72,1.3,.08); bell(76,2.1,.07)
chords=[[45,52,57,60],[41,48,53,57],[48,55,60,64],[43,50,55,59],[45,52,57,64],[41,48,53,60],[40,47,52,56]]
mel=[(76,72),(77,72),(76,79),(74,71),(76,72),(77,74),(76,80)]
for i in range(7):
    a=T0+i*2*L
    pad(chords[i],a-0.3,2*L+0.9,.055)
    bell(mel[i][0],a+.05,.16); bell(mel[i][0]-12,a+.05,.07)
    bell(mel[i][1],a+L+.05,.16); boom(a+L,.45 if i<6 else .6)
    bell(mel[i][1]+5 if i%2 else mel[i][1]-3,a+L+1.0,.06)
riser(T0+14*L-1.6,1.6,.07)
tF=T0+14*L
# final: A major lift
pad([45,52,57,61,64],tF,4.8,.08); boom(tF,.6)
for k,m in enumerate([69,73,76,81,85]): bell(m,tF+.1+k*.32,.14)
# end card
pad([45,52,57,61,64,68],tF+4.2,4.4,.05)
for k,m in enumerate([81,76,73]): bell(m,tF+4.4+k*.6,.08)
# reverb
ir_n=int(3.2*SR); ti=np.arange(ir_n)/SR
for c in range(2):
    ir=rng.standard_normal(ir_n)*np.exp(-ti*2.0); ir[:int(.02*SR)]=0; ir/=np.sqrt((ir**2).sum())
    L2=1<<int(np.ceil(np.log2(N+ir_n)))
    wet=np.fft.irfft(np.fft.rfft(out[:,c],L2)*np.fft.rfft(ir,L2),L2)[:N]
    out[:,c]=out[:,c]*.65+wet*.55
# master fade
out[-int(1.2*SR):]*=np.linspace(1,0,int(1.2*SR))[:,None]
out[:int(.3*SR)]*=np.linspace(0,1,int(.3*SR))[:,None]
out=np.tanh(out*1.3); out/=np.abs(out).max()/0.89
w=wave.open('/tmp/claude-0/s/801885956230/scratchpad/aud/music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out*32767).astype('<i2').tobytes()); w.close(); print('ok')
