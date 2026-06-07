class SoundManager {
    constructor() {
        this.ctx = null;
        this.currentMelodyTimeout = null;
        this.isPlaying = false;
        this.muted = false;
        this.masterVolume = null;
        this.melodyGain = null;
        this.currentOscillators = [];
        this.currentVibe = 'classic';
        
        // C Major Scale Frequencies
        this.notes = {
            'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00,
            'A4': 440.00, 'A#4': 466.16, 'B4': 493.88, 'C5': 523.25, 'D5': 587.33,
            'E5': 659.25, 'F5': 698.46, 'A5': 880.00, 'G5': 783.99, '0': 0 // Rest note
        };

        // Happy Birthday Melody [Note, Beats]
        this.birthdayMelody = [
            ['C4', 0.75], ['C4', 0.25], ['D4', 1], ['C4', 1], ['F4', 1], ['E4', 2],
            ['C4', 0.75], ['C4', 0.25], ['D4', 1], ['C4', 1], ['G4', 1], ['F4', 2],
            ['C4', 0.75], ['C4', 0.25], ['C5', 1], ['A4', 1], ['F4', 1], ['E4', 1], ['D4', 2],
            ['A#4', 0.75], ['A#4', 0.25], ['A4', 1], ['F4', 1], ['G4', 1], ['F4', 2]
        ];

        // Lofi chords progression (Cmaj7 - Fmaj7 - G6 - Cmaj7)
        this.lofiChords = [
            ['C4', 'E4', 'G4', 'B4'],
            ['F4', 'A4', 'C5', 'E5'],
            ['G4', 'B4', 'D5', 'F5'],
            ['C4', 'E4', 'G4', 'B4']
        ];
    }

    init() {
        if (this.ctx) return;
        
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContextClass();
            
            this.masterVolume = this.ctx.createGain();
            this.masterVolume.gain.setValueAtTime(this.muted ? 0 : 0.6, this.ctx.currentTime);
            this.masterVolume.connect(this.ctx.destination);

            this.melodyGain = this.ctx.createGain();
            this.melodyGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
            this.melodyGain.connect(this.masterVolume);
        } catch (e) {
            console.warn("Web Audio API not supported", e);
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setMuted(muted) {
        this.muted = muted;
        if (this.masterVolume && this.ctx) {
            const volume = muted ? 0 : 0.6;
            this.masterVolume.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.1);
        }
    }

    // Balloon pop sound effect: Noise burst + low pitch pop drop
    playPop() {
        this.init();
        this.resume();
        if (!this.ctx || this.muted) return;

        const now = this.ctx.currentTime;
        
        // Synthesize short high-frequency noise burst
        const bufferSize = this.ctx.sampleRate * 0.05; // 50ms
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const noiseFilter = this.ctx.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.value = 1000;

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.3, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.04);

        noise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(this.masterVolume);
        noise.start(now);

        // Underlaying low sine pop drop
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.1);

        gain.gain.setValueAtTime(0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(gain);
        gain.connect(this.masterVolume);
        osc.start(now);
        osc.stop(now + 0.12);
    }

    // Candle blow whoosh: White noise with sweeping low-pass filter
    playWhoosh() {
        this.init();
        this.resume();
        if (!this.ctx || this.muted) return;

        const now = this.ctx.currentTime;
        const duration = 0.4;
        
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);
        filter.frequency.exponentialRampToValueAtTime(80, now + duration);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterVolume);
        
        noise.start(now);
        noise.stop(now + duration + 0.05);
    }

    // Triumphant cake slicing chords sweep
    playFanfare() {
        this.init();
        this.resume();
        if (!this.ctx || this.muted) return;

        const now = this.ctx.currentTime;
        const rootFreqs = [261.63, 329.63, 392.00, 523.25]; // C major chord arpeggio
        
        rootFreqs.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            const start = now + (idx * 0.08);
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);
            
            // Subtle vibrato
            const vibrato = this.ctx.createOscillator();
            const vibratoGain = this.ctx.createGain();
            vibrato.frequency.value = 8;
            vibratoGain.gain.value = freq * 0.015;
            vibrato.connect(vibratoGain);
            vibratoGain.connect(osc.frequency);
            
            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.2, start + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.6);
            
            osc.connect(gain);
            gain.connect(this.masterVolume);
            
            vibrato.start(start);
            osc.start(start);
            
            vibrato.stop(start + 0.7);
            osc.stop(start + 0.7);
        });
    }

    // Song playback loop
    startSong(vibe = 'classic') {
        this.init();
        this.resume();
        if (!this.ctx) return;
        
        this.stopSong();
        this.isPlaying = true;
        this.currentVibe = vibe;
        
        // Define tempos (BPM)
        let bpm = 120;
        if (vibe === 'lofi') bpm = 80;
        else if (vibe === 'upbeat') bpm = 145;
        else if (vibe === 'sweet') bpm = 95;
        
        const beatDuration = 60 / bpm;
        this.playMelodyStep(0, beatDuration);
    }

    stopSong() {
        this.isPlaying = false;
        if (this.currentMelodyTimeout) {
            clearTimeout(this.currentMelodyTimeout);
            this.currentMelodyTimeout = null;
        }
        
        // Stop any active oscillators
        this.currentOscillators.forEach(osc => {
            try {
                osc.stop();
            } catch (e) {}
        });
        this.currentOscillators = [];
    }

    playMelodyStep(index, beatDuration) {
        if (!this.isPlaying || !this.ctx) return;
        
        const now = this.ctx.currentTime;
        const currentStep = this.birthdayMelody[index];
        const noteName = currentStep[0];
        const durationBeats = currentStep[1];
        const durationSec = durationBeats * beatDuration;
        
        const freq = this.notes[noteName];
        
        if (freq > 0 && !this.muted) {
            // Polyphonic Chord Accompaniment: Play beautiful warm backing chords at section boundaries
            if (index === 0) this.playBackgroundChord('C', now);
            else if (index === 6) this.playBackgroundChord('G', now);
            else if (index === 12) this.playBackgroundChord('F', now);
            else if (index === 19) this.playBackgroundChord('C', now);

            this.playInstrumentNote(freq, durationSec, this.currentVibe, now);
        }
        
        const nextIndex = (index + 1) % this.birthdayMelody.length;
        
        this.currentMelodyTimeout = setTimeout(() => {
            this.playMelodyStep(nextIndex, beatDuration);
        }, durationSec * 1000);
    }

    playBackgroundChord(chordName, startTime) {
        if (!this.ctx || this.muted) return;
        
        let freqs = [];
        if (chordName === 'C') freqs = [130.81, 196.00, 261.63, 329.63]; // C3, G3, C4, E4 (Warm C Major chord)
        else if (chordName === 'G') freqs = [98.00, 146.83, 246.94, 293.66]; // G2, D3, B3, D4 (Elegant G Major chord)
        else if (chordName === 'F') freqs = [87.31, 130.81, 220.00, 261.63]; // F2, C3, A3, C4 (Romantic F Major chord)
        
        freqs.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gainNode = this.ctx.createGain();
            
            // Soft arpeggio delay (50ms per string pluck) for high-end piano realism
            const start = startTime + (idx * 0.05);
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);
            
            // Extremely soft accompaniment gain
            gainNode.gain.setValueAtTime(0, start);
            gainNode.gain.linearRampToValueAtTime(0.04, start + 0.15);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, start + 3.0); // Resonant decay
            
            osc.connect(gainNode);
            gainNode.connect(this.masterVolume);
            
            osc.start(start);
            osc.stop(start + 3.1);
            
            this.currentOscillators.push(osc);
        });
    }

    playInstrumentNote(frequency, duration, vibe, startTime) {
        const osc = this.ctx.createOscillator();
        const subOsc = this.ctx.createOscillator(); // Sub bass or harmony oscillator
        const gainNode = this.ctx.createGain();
        
        gainNode.gain.setValueAtTime(0, startTime);
        
        if (vibe === 'lofi') {
            // Smooth, soft triangle waves with low pass filter
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(frequency, startTime);
            
            // Gentle attack and long release
            gainNode.gain.linearRampToValueAtTime(0.2, startTime + 0.08);
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.95);
            
            // Add a lowpass filter to make it sound warm/muffled
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(650, startTime);
            
            // Soft sub oscillator
            subOsc.type = 'sine';
            subOsc.frequency.setValueAtTime(frequency / 2, startTime);
            const subGain = this.ctx.createGain();
            subGain.gain.setValueAtTime(0, startTime);
            subGain.gain.linearRampToValueAtTime(0.12, startTime + 0.1);
            subGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.95);
            
            subOsc.connect(subGain);
            subGain.connect(filter);
            
            osc.connect(gainNode);
            gainNode.connect(filter);
            filter.connect(this.melodyGain);
            
            subOsc.start(startTime);
            subOsc.stop(startTime + duration);
            this.currentOscillators.push(subOsc);
            
        } else if (vibe === 'upbeat') {
            // Retro 8-bit pulse-like square waves with fast arpeggiated elements
            osc.type = 'square';
            osc.frequency.setValueAtTime(frequency, startTime);
            
            // Quick plucky envelope
            gainNode.gain.linearRampToValueAtTime(0.15, startTime + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.7);
            
            // Play an arpeggio bass note in the background
            subOsc.type = 'sawtooth';
            subOsc.frequency.setValueAtTime(frequency / 2, startTime);
            const bassGain = this.ctx.createGain();
            bassGain.gain.setValueAtTime(0, startTime);
            bassGain.gain.linearRampToValueAtTime(0.08, startTime + 0.02);
            bassGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.4);
            
            const bassFilter = this.ctx.createBiquadFilter();
            bassFilter.type = 'lowpass';
            bassFilter.frequency.setValueAtTime(400, startTime);
            
            subOsc.connect(bassGain);
            bassGain.connect(bassFilter);
            bassFilter.connect(this.melodyGain);
            
            osc.connect(gainNode);
            gainNode.connect(this.melodyGain);
            
            subOsc.start(startTime);
            subOsc.stop(startTime + duration * 0.5);
            this.currentOscillators.push(subOsc);
            
        } else if (vibe === 'sweet') {
            // Elegant synthesized Acoustic Piano (Warmer & Richer)
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(frequency, startTime);
            
            // Warm rich piano envelope
            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(0.20, startTime + 0.005); // Hammer hit
            gainNode.gain.exponentialRampToValueAtTime(0.06, startTime + 0.22); // Initial decay
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.95); // Natural release
            
            // Warm lowpass filter to cut out harsh triangle overtones, leaving a warm realistic piano wood sound
            const pFilter = this.ctx.createBiquadFilter();
            pFilter.type = 'lowpass';
            pFilter.frequency.setValueAtTime(1200, startTime);

            // Harmonic 2: Octave Higher (Sine wave for sweet clarity)
            const harm2 = this.ctx.createOscillator();
            const gain2 = this.ctx.createGain();
            harm2.type = 'sine';
            harm2.frequency.setValueAtTime(frequency * 2, startTime);
            gain2.gain.setValueAtTime(0, startTime);
            gain2.gain.linearRampToValueAtTime(0.06, startTime + 0.005);
            gain2.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.7);
            
            harm2.connect(gain2);
            gain2.connect(this.melodyGain);
            harm2.start(startTime);
            harm2.stop(startTime + duration);
            this.currentOscillators.push(harm2);
 
            // Harmonic 3: Perfect Fifth (Sine wave for sweet harmony)
            const harm3 = this.ctx.createOscillator();
            const gain3 = this.ctx.createGain();
            harm3.type = 'sine';
            harm3.frequency.setValueAtTime(frequency * 3, startTime);
            gain3.gain.setValueAtTime(0, startTime);
            gain3.gain.linearRampToValueAtTime(0.03, startTime + 0.005);
            gain3.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.5);
            
            harm3.connect(gain3);
            gain3.connect(this.melodyGain);
            harm3.start(startTime);
            harm3.stop(startTime + duration);
            this.currentOscillators.push(harm3);
 
            osc.connect(gainNode);
            gainNode.connect(pFilter);
            pFilter.connect(this.melodyGain);
            
        } else {
            // Elegant synthesized Nylon Acoustic Guitar Pluck
            osc.type = 'triangle'; // triangle wave gives a woody acoustic base tone
            osc.frequency.setValueAtTime(frequency, startTime);
            
            // Guitar envelope
            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(0.20, startTime + 0.015); // string pluck pick attack
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.9); // resonant decay
            
            // Add a brief pluck noise burst transient
            const pickNoise = this.ctx.createOscillator();
            const pickGain = this.ctx.createGain();
            pickNoise.type = 'sine';
            pickNoise.frequency.setValueAtTime(1200, startTime); // high-freq pick click
            pickGain.gain.setValueAtTime(0.06, startTime);
            pickGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.03); // extremely brief pick transient
            
            pickNoise.connect(pickGain);
            pickGain.connect(this.melodyGain);
            pickNoise.start(startTime);
            pickNoise.stop(startTime + 0.04);
            this.currentOscillators.push(pickNoise);

            // Resonant Harmonic (un-even string vibration)
            subOsc.type = 'sine';
            subOsc.frequency.setValueAtTime(frequency * 1.5, startTime); // perfect fifth overtone
            const gRes = this.ctx.createGain();
            gRes.gain.setValueAtTime(0, startTime);
            gRes.gain.linearRampToValueAtTime(0.06, startTime + 0.02);
            gRes.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.6);
            
            subOsc.connect(gRes);
            gRes.connect(this.melodyGain);
            
            osc.connect(gainNode);
            gainNode.connect(this.melodyGain);
            
            subOsc.start(startTime);
            subOsc.stop(startTime + duration);
            this.currentOscillators.push(subOsc);
        }
        
        osc.start(startTime);
        osc.stop(startTime + duration + 0.1);
        
        this.currentOscillators.push(osc);
        
        // Clean up oscillators list periodically
        setTimeout(() => {
            this.currentOscillators = this.currentOscillators.filter(o => o !== osc && o !== subOsc);
        }, (duration + 1) * 1000);
    }
}

window.soundManager = new SoundManager();
