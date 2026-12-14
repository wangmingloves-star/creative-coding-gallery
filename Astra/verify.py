"""Validate full video decodes, the timing of light cues and the decoded audio."""
import sys, json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy import signal
from PIL import Image
import cv2
cv2.setNumThreads(1)
root=Path(__file__).resolve().parent
def check(path):
    src=str(root/path)
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration,size:stream=codec_name,width,height,avg_frame_rate,duration,nb_frames,sample_rate,channels,start_time,pix_fmt,color_space','-of','json',src]))
    print(path,info,flush=True)
    vid,snd=info['streams']
    assert vid['codec_name']=='h264' and snd['codec_name']=='aac'
    assert all(abs(float(item['duration'])-30)<1.e-5 for item in [vid,snd,info['format']])
    assert all(float(item['start_time'])==0 for item in (vid,snd))
    assert int(vid['nb_frames'])==1800 and vid['avg_frame_rate']=='60/1'
    assert snd['channels']==2 and snd['sample_rate']=='48000' and vid['pix_fmt']=='yuv420p'
    cmd=['ffmpeg','-v','error','-xerror','-i',src,'-an','-vf','scale=384:216:flags=area','-pix_fmt','gray','-f','rawvideo','-']
    dat=np.frombuffer(subprocess.check_output(cmd),dtype=np.uint8).reshape(-1,216,384)
    assert len(dat)==1800
    lum=dat.mean(axis=(1,2))
    diff=np.array([cv2.absdiff(x,y).mean() for x,y in zip(dat[1:],dat)])
    peaks=sorted(np.where(diff>9.)[0]/60)
    print('Frames decoded',len(dat),'Luma',np.percentile(lum,[0,1,50,99,100]),'Duplicates',np.sum(diff<.02),'High transitions',np.round(peaks,2),flush=True)
    print('Darkest before fade',lum[:1768].min(),'final luma',lum[-1],'last ten frames',np.round(lum[-10:],2))
    assert lum[:1768].min()>8 and lum[-1]<2
    assert not np.any(diff<.01)
    post_flash=diff[round(4.25*60):round(4.65*60)]
    print('Peak luma step in the 4.25 to 4.65 second fade',post_flash.max())
    assert post_flash.max()<9.
    # At each seven-star onset, compare the halo with the preceding background.
    seq=json.loads((root/'score_notes.json').read_text())
    xy=np.array([[.13,.593],[.26,.436],[.355,.356],[.48,.501],[.62,.221],[.75,.302],[.87,.159]])
    xy[:,1]+=.062
    positions=np.round(xy*[384,216]).astype(int)
    for i,(u,key) in enumerate(seq['notes'][:7]):
        x,y=positions[i]
        frame=round(60*u)
        region=dat[frame-5:frame+6,y-11:y+11,x-11:x+11].mean(axis=(1,2))
        print(f'Note {seq["midi"][key]}   frame {frame}   peak offset {int(region.argmax())-5}   level {region[5]:.1f} (before {region[4]:.1f})')
        assert region[5]>region[4]+6 and abs(int(region.argmax())-5)<=1
    ar,ref=wavfile.read(root/'score.wav')
    a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-xerror','-i',src,'-vn','-f','f32le','-']),dtype='float32').reshape(-1,2)
    assert ar==48000 and abs(len(a)-1440000)<1024
    for t in [0,7,15,22,27]:
        sl=slice(ar*t,ar*(t+2))
        x=a[sl,0]; y=ref[sl,0].astype(np.float32)
        lag=signal.correlate(x,y,method='fft').argmax()+1-len(y)
        corr=np.corrcoef(x,y)[0,1]
        print('Audio at',t,'s: offset',lag,'samples, r',round(corr,5))
        assert abs(lag)<12 and corr>.985
    print('Audio sample peak',np.abs(a).max(),'tail RMS',np.sqrt(np.mean(a[-12000:]**2)))
    assert np.abs(a).max()<1.0
    print('OK',path,flush=True)
if __name__=='__main__':
    for p in sys.argv[1:]: check(p)
