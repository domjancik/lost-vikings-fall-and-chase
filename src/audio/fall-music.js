// Campaign IDs are stable even when chapters move in the picker.
const acts = new Map([
  [11,'tumble'],
  ...[10,4].map(id => [id,'sluice']),
  ...[2,3,7,5,8,9,0,13,12].map(id => [id,'ratchet']),
  ...[14,15,16,17,18,19,20].map(id => [id,'pursuit'])
]);
export const themeNames = Object.freeze({
  tumble:'Tavern Tumble', sluice:'Sluice Shuffle', ratchet:'Ratchet',
  pursuit:'Pursuit', resistance:'Resistance', homecoming:'Homecoming'
});
const warnings = new Map(Object.entries({
  wardenDrop:1, wardenCharge:2, inspectorAim:.75, sewerClaw:.8,
  steamCharge:.95, debrisWarning:.65, lowAir:1, laserCharge:1
}));

export function themeFor(campaign, round, phase) {
  if (campaign !== 'fall') return;
  if (round === 20) {
    if (phase === 'rise' || phase === 'hoist') return 'resistance';
    if (['free','rest','walk','dawn'].includes(phase)) return 'homecoming';
  }
  return acts.get(round);
}

// Each passage shares the same decoded recording. The two player-controlled
// waits in dawn can last indefinitely without advancing the return music.
const full = {start:0};
const release = {start:0,end:36.95};
const horizon = {start:36.95,end:60};
const tavern = {start:60,once:true};
function passageFor(theme,m) {
  if (theme !== 'homecoming') return full;
  if (m.phase !== 'dawn') return release;
  return m.age < 24 ? horizon : tavern;
}

// Share the unlocked device and master mute with effects. Keep only the
// selected track decoded, plus the outgoing source during its short fade.
export function createFallMusic(audio, request = fetch) {
  let passage=full, selected, pending, buffer, active, offset = 0, level = 0;
  let retryAt = 0;
  let warnedState, quietUntil = 0;

  // The same warning events drive both the effects and the music envelope.
  function warn(state, cue) {
    const duration = warnings.get(cue);
    if (!duration) return;
    if (state !== warnedState) quietUntil = 0;
    warnedState = state;
    quietUntil = Math.max(quietUntil, state.time + duration);
  }

  function stop(fade) {
    if (!active) return;
    const {source, gain, started} = active;
    const now = audio.context.currentTime;
    const duration = (passage.end ?? source.buffer.duration) - passage.start;
    const elapsed = offset + now - started;
    offset = passage.once ? Math.min(duration,elapsed) : elapsed % duration;
    gain.gain.setTargetAtTime(0, now, fade / 5);
    source.stop(now + fade);
    active = null;
  }

  async function load(name, controller) {
    try {
      const response = await request('assets/audio/fall-music/' + name + '.mp3', {signal:controller.signal});
      if (!response.ok) throw new Error('Music HTTP ' + response.status);
      const decoded = await audio.context.decodeAudioData(await response.arrayBuffer());
      if (pending === controller) buffer = decoded;
    } catch (error) {
      if (!controller.signal.aborted) {
        retryAt = audio.context.currentTime + 30;
        console.warn('Campaign music unavailable', name, error);
      }
    } finally {
      if (pending === controller) pending = null;
    }
  }

  function sync(campaign, state, playing) {
    if (state !== warnedState) warnedState = null;
    const m = state.machine;
    const theme = themeFor(campaign, state.round, m?.phase);
    const next = passageFor(theme,m);
    if (theme !== selected) {
      stop(theme === 'homecoming' ? 1.35 : .8);
      pending?.abort();
      pending = buffer = null;
      selected = theme;
      offset = retryAt = 0;
    }
    if (passage !== next) {
      stop(1.15);
      passage = next;
      offset = 0;
    }
    const ctx = audio.context;
    if (!theme || !playing || !audio.enabled || ctx?.state !== 'running') {
      stop(.08);
      return;
    }
    if (!buffer) {
      if (!pending && ctx.currentTime >= retryAt) {
        pending = new AbortController();
        void load(theme, pending);
      }
      return;
    }
    const now = ctx.currentTime;
    if (!active) {
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      source.buffer = buffer;
      source.loop = !passage.once;
      if (passage.end) {
        source.loopStart = passage.start;
        source.loopEnd = passage.end;
      }
      gain.gain.value = 0;
      source.connect(gain);
      gain.connect(audio.musicOutput);
      source.onended = () => { source.disconnect(); gain.disconnect(); };
      source.start(now, passage.start + offset);
      active = {source, gain, started:now};
      level = 0;
    }
    const quiet = (state.round === 11 && (m.phase !== 'play' || m.dialogue?.until > state.time)) ||
      (warnedState === state && state.time < quietUntil) ||
      (state.round === 20 && (m.phase === 'welcome' || m.phase === 'rise' ||
        m.phase === 'hoist' && state.time - m.breakAt < 2.35 ||
        m.phase === 'rest' && state.time - m.greeting < 3));
    // Pursuit measures 3.5 dB below Ratchet. Recover 2 dB, retaining the
    // quieter final act and the same relative dip for warnings and dialogue.
    const trim = theme === 'pursuit' ? 10 ** (2 / 20) : 1;
    const toast = passage === tavern && m.age >= 39.5;
    const target = (quiet ? .12 : toast ? .22 : .32) * trim;
    if (level !== target) {
      active.gain.gain.setTargetAtTime(target, now, target && target < level ? .08 : level ? .35 : .18);
      level = target;
    }
  }

  return {sync, warn, get playing(){ return active ? selected : ''; }};
}
