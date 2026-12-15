(() => {
  'use strict';

  let ctx, master, timer, sleepTimer, resting=false;
  let allowed = false, enabled = true;
  let step = 0, next = 0;
  const hz = note => 440 * 2 ** ((note - 69) / 12);

  // Rounded attacks and decays keep even the short pulse tones click-free.
  function tone(at, note, duration, volume, shape = 'triangle', endNote = note) {
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = shape;
    oscillator.frequency.setValueAtTime(hz(note), at);
    if (endNote !== note) {
      oscillator.frequency.exponentialRampToValueAtTime(hz(endNote), at + duration * 0.8);
    }
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(volume, at + 0.006);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    oscillator.connect(envelope).connect(master);
    oscillator.start(at);
    oscillator.stop(at + duration + 0.01);
  }

  const effects = {
    jump(t) {
      tone(t, 59, 0.23, 0.12, 'triangle', 84);
      tone(t + 0.035, 69, 0.14, 0.025, 'square', 91);
    },
    land(t) { tone(t, 49, 0.085, 0.11, 'sine', 34); },
    coin(t) {
      tone(t, 83, 0.085, 0.047, 'square');
      tone(t + 0.06, 90, 0.32, 0.095);
    },
    win(t) {
      [74, 78, 81, 86, 90].forEach((n, i) => {
        tone(t + i * 0.11, n, i === 4 ? 0.85 : 0.28, 0.11);
        tone(t + i * 0.11, n - 12, 0.28, 0.031, 'square');
      });
      tone(t + 0.45, 69, 0.8, 0.078);
    },
    fall(t) {
      tone(t, 70, 0.5, 0.1, 'triangle', 35);
      tone(t + 0.085, 71, 0.45, 0.03, 'square', 34);
    },
    click(t) { tone(t, 75, 0.075, 0.09, 'triangle', 68); },
    hint(t) {
      tone(t, 81, 0.28, 0.11, 'sine');
      tone(t + 0.085, 88, 0.52, 0.085);
    },
    switch(t) {
      tone(t, 56, 0.08, 0.048, 'square', 49);
      tone(t + 0.045, 68, 0.1, 0.09);
    },
    unlock(t) {
      [69, 74, 78, 81].forEach((n, i) => tone(t + i * 0.063, n, 0.33, 0.103));
    },
    bounce(t) {
      tone(t, 43, 0.15, 0.125, 'triangle', 82);
      tone(t + 0.09, 75, 0.2, 0.08, 'triangle', 88);
    },
    warp(t) {
      [0, 0.07, 0.14].forEach(d => tone(t + d, 84, 0.27, 0.06, 'triangle', 54));
    }
  };

  [62,64,66,69,71].forEach((note,i)=>{
    effects['note'+(i+1)]=t=>{
      tone(t,note+12,.38,.092);
      tone(t+.004,note+24,.14,.025,'sine')
    }
  });

  // Sixteen bars in D. Each row is eight eighth notes, with zero for a rest.
  const melody = [
    [78, 0, 81, 83, 0, 81, 0, 0], [76, 0, 0, 74, 76, 0, 0, 0],
    [71, 0, 74, 76, 78, 0, 74, 0], [0, 0, 0, 0, 69, 0, 71, 0],
    [74, 0, 0, 78, 76, 0, 74, 0], [69, 0, 0, 0, 0, 0, 0, 0],
    [71, 0, 74, 0, 76, 78, 0, 81], [0, 0, 76, 0, 0, 0, 0, 0],
    [78, 0, 81, 83, 0, 86, 0, 0], [85, 0, 0, 81, 76, 0, 0, 0],
    [74, 0, 78, 0, 83, 0, 81, 0], [0, 0, 0, 0, 78, 0, 76, 0],
    [71, 0, 0, 74, 78, 0, 76, 0], [0, 0, 69, 0, 0, 0, 0, 0],
    [71, 0, 74, 76, 0, 81, 0, 0], [74, 0, 0, 0, 0, 0, 0, 0]
  ];
  const backing = [
    [50, 57, 66], [45, 57, 64], [47, 54, 62], [42, 54, 61],
    [43, 55, 62], [50, 57, 66], [43, 55, 62], [45, 52, 64]
  ];

  function schedule() {
    const now = ctx.currentTime;
    if (next < now) next = now + 0.015;
    while (next < now + 0.32) {
      const bar = Math.floor(step / 8);
      const beat = step % 8;
      const note = melody[bar][beat];
      const chord = backing[bar === 15 ? 0 : bar % 8];
      if (note) {
        tone(next, note, 0.57, 0.045);
        tone(next, note + 12, 0.14, 0.006, 'square');
      }
      if (beat === 0 || beat === 4) tone(next, chord[beat / 4], 0.82, 0.052);
      if (beat === 2 || beat === 6) tone(next, chord[2], 0.44, 0.029, 'sine');
      step = (step + 1) % (melody.length * 8);
      next += 30 / 104;
    }
  }

  function sync() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || !allowed) return;
    if (!enabled || document.hidden || resting) {
      if (master) {
        clearInterval(timer);
        master.disconnect();
        master = null;
        ctx.suspend().catch(() => {});
      }
      return;
    }
    if (!ctx) {
      try { ctx = new Audio(); } catch { return; }
    }
    if (!master || ctx.state !== 'running') ctx.resume().catch(() => {});
    if (master) return;
    master = ctx.createGain();
    master.connect(ctx.destination);
    next = ctx.currentTime + 0.08;
    schedule();
    timer = setInterval(schedule, 220);
  }

  document.addEventListener('visibilitychange', sync);
  window.Sounds = {
    unlock() { allowed = true; this.resume(); },
    resume() { clearTimeout(sleepTimer); resting=false; sync(); },
    rest(delay=0) {
      clearTimeout(sleepTimer);
      const stop=()=>{ resting=true;sync() };
      if(delay) sleepTimer=setTimeout(stop,delay);
      else stop()
    },
    setEnabled(value) { enabled = !!value; sync(); },
    play(name) {
      if (master && Object.prototype.hasOwnProperty.call(effects, name)) {
        effects[name](ctx.currentTime);
      }
    }
  };
})();
