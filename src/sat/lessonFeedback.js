let audio;
export function playLessonSound(account,report){
  if(!account.lessonSounds)return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state!=="running")audio.resume().catch(()=>{});
    const output=report?audio.createAnalyser():audio.destination;
    if(report){
      output.fftSize=32768;
      output.connect(audio.destination);
      const samples=new Float32Array(output.fftSize);
      let peak=0,checks=0;
      const started=audio.currentTime;
      const monitor=setInterval(()=>{
        output.getFloatTimeDomainData(samples);
        for(const value of samples)peak=Math.max(peak,Math.abs(value));
        if(++checks>=60||audio.currentTime-started>.45){
          clearInterval(monitor);
          output.disconnect();
          report(peak>.001);
        }
      },50);
    }
    [523,784].forEach((hz,i)=>{
      const tone=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+.035+i*.095;
      tone.frequency.value=hz;
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(.05,start+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.27);
      tone.connect(gain).connect(output);
      tone.start(start);tone.stop(start+.28);
    });
  }catch{report?.(false)}
}
