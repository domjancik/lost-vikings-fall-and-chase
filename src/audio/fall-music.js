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
    const {source, gain, started, groove} = active;
    const now = audio.context.currentTime;
    const duration = (passage.end ?? source.buffer.duration) - passage.start;
    const elapsed = offset + Math.max(0,now - started);
    offset = passage.once ? Math.min(duration,elapsed) : elapsed % duration;
    gain.gain.setTargetAtTime(0, now, fade / 5);
    source.stop(now + fade);
    groove?.stop(now + fade);
    active = null;
  }

  async function decode(name, controller) {
    const response = await request('assets/audio/fall-music/' + name + '.mp3', {signal:controller.signal});
    if (!response.ok) throw new Error('Music HTTP ' + response.status);
    return audio.context.decodeAudioData(await response.arrayBuffer());
  }
  async function load(name, controller) {
    try {
      const [main, groove] = await Promise.all([decode(name,controller),
        name==='resistance' ? decode('resistance-groove',controller).catch(()=>null) : null]);
      if (pending === controller) buffer = {main,groove:groove?.duration===main.duration?groove:null};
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
      source.buffer = buffer.main;
      source.loop = !passage.once;
      if (passage.end) {
        source.loopStart = passage.start;
        source.loopEnd = passage.end;
      }
      gain.gain.value = 0;
      gain.connect(audio.musicOutput);
      const started=buffer.groove?now+.025:now;
      active = {source, gain, started};
      if(buffer.groove){
        const groove=ctx.createBufferSource(), dry=ctx.createGain(), fullMix=ctx.createGain();
        groove.buffer=buffer.groove;
        groove.loop=true;
        groove.connect(dry); dry.connect(gain);
        source.connect(fullMix); fullMix.connect(gain);
        groove.onended=()=>{groove.disconnect();dry.disconnect()};
        source.onended=()=>{source.disconnect();fullMix.disconnect();gain.disconnect()};
        Object.assign(active,{groove,dry,fullMix});
        groove.start(started,offset);
      }else{
        source.connect(gain);
        source.onended = () => { source.disconnect(); gain.disconnect(); };
      }
      source.start(started, passage.start + offset);
      level = 0;
    }
    if(active.groove){
      // Both masters contain the same performance. Complementary linear
      // gains preserve the shared groove as the orchestration arrives.
      const mix = m.cutAt!=null ? 1 : m.blastAt!=null||m.broken ? .8 :
        m.jack!=null ? .58 : m.hits ? .32 : 0;
      if(mix!==active.mix){
        for(const [node,value] of [[active.dry,(1-mix)*10**(-.8/20)],[active.fullMix,mix]]){
          if(active.mix==null)node.gain.value=value;
          else node.gain.setTargetAtTime(value,now,.55);
        }
        active.mix=mix;
      }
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
