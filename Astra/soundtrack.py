"""Astra / The Seven Lights. Original 30 s score and sound design.
Run with python soundtrack.py. No samples or network services required.
"""
from pathlib import Path
import json

import numpy as np
from scipy import signal
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parent
sequence = json.loads((ROOT / "score_notes.json").read_text(encoding="utf8"))
sr, end = 48000, 30
n = end * sr
f32 = np.float32
tau = 2 * np.pi
rng = np.random.default_rng(3)
mix, room, hall, delay = [np.zeros((n, 2), f32) for _ in range(4)]


def seconds(length):
    return np.arange(round(length*sr), dtype=f32)/sr


def smooth(x, a, b):
    k = np.clip((x-a)/(b-a), 0., 1.)
    return k*k*(3 - 2*k)


def hz(midi):
    return 440 * 2 ** ((midi-69) / 12)


def filt(x, freq, typ="low", order=2):
    return signal.sosfilt(signal.butter(order, freq, typ, fs=sr, output="sos"),
                          x, axis=0).astype(f32)


def hiss(length, band):
    v = filt(rng.standard_normal(length, dtype=f32), band, 'bandpass')
    return v / np.std(v)


def put(st, wave, level, pan=0, r=.18, h=.21, d=0.):
    """Equal-power pan into four stereo buses, sample timed."""
    start = round(st*sr)
    a, b = max(0, start), min(n, start+len(wave))
    if b <= a:
        return
    p = pan if np.isscalar(pan) else pan[a-start:b-start]
    x = wave[a-start:b-start]*level
    for i, angle in enumerate([-1, 1]):
        s = x*np.sqrt(1.+angle*p)
        mix[a:b,i] += s
        if r:
            room[a:b,i] += r*s
        if h:
            hall[a:b,i] += h*s
        if d:
            delay[a:b,i] += d*s


def felt(st, midi, level, pan=0., glass=0., d=.08, length=4.2, distant=False):
    """Inharmonic unison strings, soft hammer and crystal resonance."""
    t = seconds(length)
    f = hz(midi)
    env = (1-np.exp(-t*340))*smooth(t, length, length*.70)
    hit = np.zeros_like(t)
    for i, coef in enumerate([1, .46, .235, .137, .052, .041, .022, .026, .015], 1):
        k = i*np.sqrt(1+.00012*i*i)
        ang = tau*f*k*t + rng.uniform(-.6, .6) + .075*k*(1-np.exp(-t*84))
        beat = tau*min(1.65, .00088*f)*k*t
        phase = np.sin(ang) + .4*np.sin(ang + beat) + .25*np.sin(ang - beat*.82)
        life = (1.52*(320/f)**.28) / (i**.69)
        hit += phase * (coef/1.65) * (.75*np.exp(-t/life)+.25*np.exp(-t*8*i**.27))
    if glass:
        for k, strength, fall in [(2.001,.34,1.7), (3.017,.145,2.6),
                                  (4.19,.065,5), (6.78,.032,12), (9.33,.014,16)]:
            hit += strength*glass*np.sin(tau*f*k*t+.61)*np.exp(-t*fall)
    knock = .13*hiss(len(t), [105, 760])*np.exp(-t*40)
    knock += .052*hiss(len(t), [1650, 5300])*np.exp(-t*110)
    wave = (hit+knock)*env
    if distant:
        wave = filt(wave, 1750)
    put(st, wave, level, pan, .20, .55 if distant else .31, d)


def chime(st, midi, level, pan):
    t = seconds(1.6)
    f = hz(midi)
    x = np.sin(t*tau*f+.75*np.sin(t*tau*f*3.01)*np.exp(-t*25))
    x += .12*np.sin(t*tau*f*2.022)*np.exp(-t*5)
    env = smooth(t, 0,.006)*np.exp(-t*4.3)*smooth(t,1.6,1.25)
    put(st, x*env, level, pan,.24,.58,.24)


def choir(st, midi, length, level, rise, fall, airy=.5):
    """Slow ensemble with independent bows, smoothed pitch wander and vibrato."""
    t = seconds(length)
    f = hz(midi)
    for i, win in enumerate((-.72, -.21, .27, .77)):
        vib = rng.uniform(0.,tau)
        glide = (.0037*win + rng.uniform(-.0008,.0008))*t
        glide += .000095*np.sin(t*tau*rng.uniform(4.4, 5.5) + vib)
        glide += .00052*np.sin(t*tau*rng.uniform(.27,.77) + vib*4)
        ang = (t+glide)*tau*f + rng.uniform(0,tau)
        wave = np.zeros_like(t)
        colour = 1 + .18*np.sin(t*tau*.5+vib)
        for h in range(1, min(16, int(6000/f)+1)):
            fr = f*h
            formants = .7*np.exp(-((fr-1460)/240)**2) + .95*np.exp(-((fr-2680)/580)**2)
            tone = (1 + airy*formants) * np.exp(-fr/(1100+2000*airy))
            s = np.sin(ang*h + np.sin(vib*h)*1.1)
            wave += s * (tone / h**(1.3-.33*airy)) * (colour if h>2 else 1)
        env = smooth(t,-.01, rise*(.92+.045*i))*smooth(t,length, length-fall)
        env *= .90 + .1*np.sin(.86*t+vib)
        put(st + rng.uniform(-.034,.034), wave*env, level*.47, win, .13,.26)


def floor(st, midi, length, level, rise=.13):
    t = seconds(length)
    w = t*tau*hz(midi)
    z = np.sin(w)+.32*np.sin(2*w+.38)+.16*np.sin(3*w-.8)+.06*np.sin(4*w+.68)
    z += .2*np.sin(w*2.005)
    env = smooth(t,0,rise)*smooth(t,length,length-.62)
    put(st, np.tanh(1.15*z)*env, level,0,.05,.018)


def pizz(st, midi, level, pan, length=.65, dark=False):
    t = seconds(length)
    angle = tau*hz(midi)*t
    x = np.zeros_like(t)
    for h in range(1, 9):
        s = np.sin(h*angle + .225*h*(1-np.exp(-115*t)) + .35*h)
        x += s*h**(-1.35 if dark else -.81)*np.exp(-t*(5.5+1.4*h))
    x += hiss(len(t),[1200,4300])*.075*np.exp(-t*76)
    env = smooth(t,0,.011 if dark else .005)*smooth(t,length,.68*length)
    put(st, x*env, level, pan,.18,.09,.05 if dark else .16)


def impact(st, level, weight=1.):
    """Rounded skin hit, deep resonance and an airy upper transient."""
    t = seconds(2.8)
    phase = tau*(47.3*t + 2.7*(1-np.exp(-t*33)) + 3.6*(1-np.exp(-t*3)))
    low = np.sin(phase)*np.exp(-t*3.25/weight)
    low += .31*np.sin(phase*2.02)*np.exp(-t*7.5)
    low += .22*hiss(len(t),[80,195])*np.exp(-t*5.3)
    env = smooth(t,0,.006)*smooth(t,2.8,2)
    put(st, np.tanh(1.45*low)*env,level,0,.2,.1)
    for pan in [-.65,.65]:
        body = .20*hiss(len(t),[320,1410])*np.exp(-t*7)
        body += .083*hiss(len(t),[2500,9800])*np.exp(-t*6)
        put(st,body*env,level,pan,.32,.51)


def wind(at, pre, post, level, direction=1):
    """A diffuse stereo rush that rises in brightness as it passes."""
    t = seconds(pre+post)-pre
    for side in (-1,1):
        env = smooth(t,-pre,.006)*smooth(t,post,-.028)
        soft = hiss(len(t),[105,570])*.57 + hiss(len(t),[600,1950])*.17
        glint = hiss(len(t),[3000,10000])*.125*env**3
        pan = .55*side + direction*.39*np.tanh(t*4)
        put(at-pre, (soft+glint)*env**1.45, level,pan,.15,.26)


def tick(st, level, pan):
    t = seconds(.16)
    a = rng.uniform(.76,1.3)
    x = hiss(len(t),[2800,12000])*.36*np.exp(-t*166)
    x += (.4*np.sin(t*tau*a*1350)+.46*np.sin(t*tau*a*620))*np.exp(-t*61)
    put(st, x*smooth(t,0,.001)*smooth(t,.16,.1),level,pan,.26,.16,.08)


def reverse_bell(at, length, midi, level):
    t = seconds(length)[::-1]
    angle = tau*hz(midi)*t
    z = .85*np.sin(angle) + .48*np.sin(angle*1.998) + .22*np.sin(angle*3.01)
    env = smooth(t,length,0)**2*smooth(t,0,.022)
    put(at-length, z*env,level,.65*np.cos(t*4),.25,.36)


# Space and harmony. Chord changes anticipate the picture by their attack time.
for pan in (-.85,.85):
    t = seconds(30)
    x = .67*hiss(n,[230,970]) + .16*hiss(n,[2500,8500])
    put(0,x*(.65+.35*np.sin(t*1.58+pan)),.005,pan,0,0)

chords = [
    # onset, length, bass, strings, intensity, bow time, brilliance
    (0,  4, 35, [50,57,61,66,71],      .33,.99,.12),
    (4,  3, 38, [50,54,57,64,69],      .64,.52,.45),
    (7,  2, 31, [47,54,57,62,66],      .49,.58,.33),
    (9,  2, 35, [47,54,57,61,66],      .52,.58,.33),
    (11, 2, 40, [47,52,55,62,66],      .56,.51,.40),
    (13, 2, 33, [45,52,57,59,64],      .66,.45,.50),
    (15, 2, 35, [47,54,57,62,66,73],   .73,.42,.42),
    (17, 2, 31, [43,50,54,59,62,69],   .82,.47,.47),
    (19, 2, 38, [45,50,54,57,64,69,78],1.00,.40,.73),
    (21, 2, 33, [45,52,57,61,64,71,76],1.03,.47,.69),
    (23, 1.1,31,[43,50,54,59,62,69],   .78,.31,.47),
    (25, 4.8,38,[45,50,54,57,64,69],   .53,.74,.28),
]
for mark, span, bass, strings, strength, rise, edge in chords:
    tail = .65 if mark not in (13,23) else .29
    for j,m in enumerate(strings):
        amp = .072 * strength * (.78 if j<2 else 1) * (.78 if m>70 else 1)
        choir(mark-rise*.42, m, span+tail+rise*.42, amp,
              rise, .91 if mark!=25 else 3.15, edge)
    floor(mark, bass, span+tail*.47, strength*.226, .44 if not mark else .121)
    if mark in (4, 15, 19, 21, 25):
        floor(mark, bass-12, span+.22, strength*.082,.24)

# Opening and title reveal
wind(.4,.66,1.55,.062)
impact(.02,.112,.8)
for (when,star,amp,pan) in [(.35,0,.18,-.19),(1.5,2,.138,.23),(2,3,.133,.34),(2.75,1,.15,-.1)]:
    felt(when,sequence['midi'][star],amp,pan,.36,.14,distant=True)
reverse_bell(3.975,1.02,69,.064)
wind(3.97,1.22,1.47,.125)
impact(4,.36,1.29)
for j,m in enumerate([38,50,57,64,66,81]):
    felt(4+.019*j, m, [.159,.116,.11,.082,.137,.043][j], -.25+.108*j, .51)
chime(5.5,81,.058,.39)
chime(5.75,85,.038,-.38)
chime(6.25,76,.048,-.07)

# Drawing points of light
wind(7,.88,.63,.075,-1)
impact(7,.218,.78)
for k,m in enumerate([55,62,66,69,71,74,73,69]):
    felt(7+k*.5,m,.10+.032*(k%3==0),np.sin(k*1.15)*.40,.38,.11,2.51)
for k,m in enumerate([83,86,90,93,97,90,86]):
    chime(7.25+k*.50,m,.037-.0022*k,.66*np.sin(k*1.92))
    tick(7.247+k*.5,.051,.69*np.sin(k*1.92))

# Clockwork and gathering speed
wind(10.99,.54,.75,.092)
impact(11,.233,.81)
for start,pattern,vel in [
    (11,[40,47,55,59,62,55,47,59],.10), (13,[45,52,57,59,61,64,69],.125),
    (15,[47,54,57,62,66,57,54,61],.102), (17,[43,50,54,59,62,54,59,62],.116),
    (19,[50,57,64,66,69,64,57,66],.146), (21,[45,52,57,61,64,57,61,64],.139),
    (23,[43,50,54,59],.115)]:
    for k, m in enumerate(pattern):
        st = start+.25*k
        pizz(st, m, vel*(.69 if k%2 else 1), .32*np.sin(k*1.53),dark=m<54)
        tick(st, .048 if k%2 else .085, .47*np.sin(k*.85))
        if start in (11, 13, 19, 21) and k in (1,4,6):
            tick(st+.125,.044,-.58*np.cos(k*2.2))
        if k in (0,3,6) and start<23:
            pizz(st, pattern[0]-12,vel*1.28,.07,.7,True)
for k in (12,13,14,16,18,20,22):
    impact(k,.16 if k<19 else .203,.52)
for j in range(5):
    chime(13.5+.249*j,[76,78,81,83,85][j],.044, .53-j*.26)
reverse_bell(14.72,1.57,66,.115)
wind(14.55,1.85,.29,.117,-1)
wind(15,.21,.88,.072)
impact(15,.30,1.02)

# Seven stars / the melodic reveal
for st, star in sequence["notes"]:
    v = 1.05 if st in (15,17,19,21,23,25) else .91
    if st == 19: v = 1.22
    midi = sequence['midi'][star]
    pan = (star-3)*.091
    felt(st, midi, .254*v, pan, .97,.103,3.28 if st<25 else 4.7)
    chime(st, midi+12, .066*v, -pan)
    if st<24:
        felt(st+.008, midi-12, .106*v, -pan*.7,.11,.031,2.46)
    if 19<=st<23:
        felt(st+.014, midi+12,.047*v,-pan,.49,.077,2.03)

# Wide sky and resolution
reverse_bell(19,1.42,81,.068)
wind(18.96,1.75,1.88,.145)
impact(19,.412,1.34)
impact(21,.295,1)
impact(23,.226,.70)
wind(21,.87,1.47,.064,-1)
for st, tones in [(19,[78,81,85,88,90,88,85,81]), (21,[76,81,83,85,88,90,88,83])]:
    for j,m in enumerate(tones):
        chime(st+.125+j*.25,m,.034*np.exp(-j*.082),.72*np.sin(j*1.28))
wind(23.94,.77,.42,.101,-1)
reverse_bell(24.99,.79,69,.078)
wind(24.96,.61,1.16,.109)
impact(25,.319,1.23)
for j,m in enumerate([38,50,57,66,76]):
    felt(25+.016*j,m,[.154,.135,.103,.089,.054][j],-.18+j*.12,.61,.056,4.84)
for when,m,amp,pan in [(25.5,69,.095,.16),(25.75,71,.106,.27),(26.5,66,.106,-.12),
                       (27,76,.06,.24),(27.5,74,.093,-.11)]:
    felt(when,m,amp,pan,.65,.061,3.28)


def impulse(span, predelay, rt, cutoff):
    t = seconds(span)
    ir = np.zeros((len(t),2),f32)
    for side in range(2):
        z = rng.standard_normal(len(t), dtype=f32)
        v = filt(z,cutoff)
        v = filt(v,160,'high')
        high = v-filt(v,2350)
        v -= (1-np.exp(-t*3.3))*high
        v *= np.exp(-t*6.91/rt)*smooth(t,predelay,predelay+.046)
        v /= np.linalg.norm(v)
        ir[:,side] = v
    return ir


for sec, amp in [(.375,.77),(.75,.36),(1.125,.19)]:
    count = int(sr*sec)
    tap = filt(delay[:-count], [290,5200], 'bandpass')[:,::-1]*amp
    mix[count:] += tap
    hall[count:] += tap*.38
for bus, ir in [(room, impulse(1.1,.009,.85,8500)),(hall,impulse(4.9,.044,4.7,6900))]:
    wet = signal.oaconvolve(bus, ir, axes=0)[:n]
    mix += wet*.68

# Stereo-linked gentle gain reduction, low-end cleanup and peak headroom.
mix = filt(mix, 31, "high")
mix += .53 * signal.sosfiltfilt(signal.butter(2, 2150, "high", fs=sr, output="sos"),
                                 mix, axis=0).astype(f32)
t = seconds(end)
mix *= (smooth(t,0,.128)*smooth(t,29.98,28.13))[:,None]
mix *= (1-.46*smooth(t,14.59,14.8)*smooth(t,15,14.89))[:,None]
mix *= (1-.40*smooth(t,24.02,24.36)*smooth(t,24.94,24.56))[:,None]
power = np.sqrt(np.maximum(0,signal.fftconvolve(np.mean(mix**2, axis=1),
                     np.hanning(19201).astype(f32)/9600,mode="same")))
gain = (.186/np.maximum(power,.186))**.50
mix *= gain[:,None]
mix = np.tanh(mix*.86)
mix *= .818/np.max(np.abs(mix))
wavfile.write(ROOT/"score.wav",sr,np.round(mix*32767).astype(np.int16))
print('seconds',len(mix)/sr,'peak',np.max(np.abs(mix)),'correlation',np.corrcoef(mix.T)[0,1])
print('RMS dB by second',np.round(10*np.log10((mix.reshape(30,-1)**2).mean(axis=1)),1))
