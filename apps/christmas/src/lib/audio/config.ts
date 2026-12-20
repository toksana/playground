// Numbers of the globe's synthesised sound. Units: gain in [0, 1] before
// the master gain, hertz, seconds; energy is the shake's, in [0, 1].

// Master output and the click-free ramp mute and unmute use.
export const MASTER_GAIN = 0.8;
export const MUTE_RAMP_SECONDS = 0.03;

// Noise buffer the rustle loops and the thud's burst reads.
export const NOISE_SECONDS = 2;

// Rustle: filtered noise, louder and brighter the harder the shake.
export const RUSTLE_MAX_GAIN = 0.22;
// gain = max · energy^curve: light shakes only whisper.
export const RUSTLE_CURVE = 1.6;
export const RUSTLE_MIN_CUTOFF_HZ = 450;
export const RUSTLE_MAX_CUTOFF_HZ = 4500;
// Time constant gain and cutoff glide to a new level with.
export const RUSTLE_SMOOTHING_SECONDS = 0.06;

// Chime: a glass knock on each new shake.
// Energy rises add up in the gate; this much (after its decay) rings.
// Below one Space press (0.45), above a slow drag's trickle.
export const CHIME_MIN_RISE = 0.12;
// A rise this big rings at full gain and brightness.
export const CHIME_FULL_RISE = 0.6;
// Half-life of the gate's sum, so a slow drift never adds up to a knock.
export const CHIME_RISE_HALF_LIFE_SECONDS = 0.12;
// Shortest gap between two chimes.
export const CHIME_COOLDOWN_SECONDS = 0.18;
export const CHIME_MAX_GAIN = 0.28;
// Major pentatonic from C6: any two in a row sound fine together.
export const CHIME_NOTES_HZ = [1046.5, 1174.66, 1318.51, 1567.98, 1760];
// Glass-like inharmonic partials; upper ones fade faster and only ring
// out on hard shakes (scaled by brightness).
export const CHIME_PARTIALS = [
  { ratio: 1, gain: 1, decaySeconds: 1.6 },
  { ratio: 2.76, gain: 0.45, decaySeconds: 0.7 },
  { ratio: 5.4, gain: 0.2, decaySeconds: 0.35 },
];
export const CHIME_ATTACK_SECONDS = 0.004;

// Thud: Santa falling into the snow.
export const THUD_GAIN = 0.55;
// Softer thud when Santa bursts out of his snow mound.
export const SHAKE_OFF_THUD_GAIN = 0.3;
export const THUD_START_HZ = 110;
export const THUD_END_HZ = 45;
export const THUD_SWEEP_SECONDS = 0.25;
export const THUD_DECAY_SECONDS = 0.4;
export const THUD_ATTACK_SECONDS = 0.005;
// Soft snow crunch on top of the low sine.
export const THUD_NOISE_GAIN = 0.35;
export const THUD_NOISE_CUTOFF_HZ = 350;
export const THUD_NOISE_SECONDS = 0.18;

// Exponential ramps can't reach 0: envelopes end here, then stop.
export const SILENT_GAIN = 0.0001;
// Extra time a voice keeps running after its envelope ends.
export const STOP_MARGIN_SECONDS = 0.05;
