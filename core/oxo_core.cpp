// ELITA-1 v0.5.7b4 sound core: the Oxo Synth2 engine (MIT, core/oxo/, see NOTICE-OxoSynth2.md) behind the C API that js/core/core-worklet.js drives.
// The engine does its own voice allocation, mono / legato, portamento, arpeggiator, MIDI routing and effects; this file only adapts it to the AudioWorklet.
#include "oxo/Sy1Codec.hpp"
#include "oxo/Synth.hpp"

#include <new>

using namespace oxo::s2;

#define EC_EXPORT(name) __attribute__((export_name(#name)))

namespace {
constexpr int kMaxFrames = 1024;
Synth *synth = nullptr;
float outL[kMaxFrames], outR[kMaxFrames];
double peakL = 0, peakR = 0;
char sy1Text[1 << 16];
int sy1Values[kParamCount + 1];
}

extern "C" {
EC_EXPORT(ec_init) void ec_init(double sampleRate) {
    if (!synth) synth = new Synth();
    synth->SetSampleRate(sampleRate);
    synth->Reset();
}
// id 0..98 = Synth1 parameter (native value, the panel's raw value); 99 = master volume. value = -9999: the parameter's default (hidden parameters of a patch that lacks them).
EC_EXPORT(ec_set_param) void ec_set_param(int id, int value) {
    if (!synth) return;
    if (id == kVolumeParamId) { synth->SetVolume(ClampValue(id, value)); return; }
    if (id < 0 || id >= kParamCount) return;
    synth->SetParam(id, value == -9999 ? kParams[size_t(id)].def : ClampValue(id, value));
}
EC_EXPORT(ec_set_tempo) void ec_set_tempo(double bpm) { if (synth && bpm >= 20.0 && bpm <= 999.0) synth->SetTransport(bpm, 0, false); }
EC_EXPORT(ec_note_on) void ec_note_on(int key, int velocity) { if (synth && key >= 0 && key < 128) synth->NoteOn(key, velocity < 1 ? 1 : velocity > 127 ? 127 : velocity); }
EC_EXPORT(ec_note_off) void ec_note_off(int key) { if (synth && key >= 0 && key < 128) synth->NoteOff(key); }
EC_EXPORT(ec_sustain) void ec_sustain(int down) { if (synth) synth->SetSustain(down != 0); }
EC_EXPORT(ec_cc) void ec_cc(int cc, int value) { if (synth) synth->ControlChange(cc & 127, value < 0 ? 0 : value > 127 ? 127 : value); }
EC_EXPORT(ec_bend) void ec_bend(int value14) { if (synth) synth->PitchBend(value14 < 0 ? 0 : value14 > 16383 ? 16383 : value14); }
EC_EXPORT(ec_pressure) void ec_pressure(int value) { if (synth) synth->ChannelPressure(value < 0 ? 0 : value > 127 ? 127 : value); }
EC_EXPORT(ec_panic) void ec_panic() { if (synth) synth->Panic(); }
// A patch is about to be loaded (the panel sets all parameters next): fade the mix and clear the delay, as the Oxo editor does.
EC_EXPORT(ec_patch_begin) void ec_patch_begin() { if (synth) { synth->ClearDelay(); synth->BeginPatchChange(); } }
// .sy1 text -> the 99 native values, with Oxo's exact legacy-version conversion and out-of-range clamping (Sy1Codec.hpp). The main thread writes the text into ec_sy1_text(), calls ec_parse_sy1(length)
// and reads ec_sy1_values(): 99 values, then the ver number. Returns the number of values.
EC_EXPORT(ec_sy1_text) char *ec_sy1_text() { return sy1Text; }
EC_EXPORT(ec_sy1_values) int *ec_sy1_values() { return sy1Values; }
EC_EXPORT(ec_parse_sy1) int ec_parse_sy1(int length) {
    if (length < 0) length = 0;
    if (length > int(sizeof(sy1Text))) length = int(sizeof(sy1Text));
    const Sy1Patch p = ParseSy1(std::string_view(sy1Text, size_t(length)));
    for (int i = 0; i < kParamCount; ++i) sy1Values[i] = p.values[size_t(i)];
    sy1Values[kParamCount] = p.version;
    return kParamCount;
}
EC_EXPORT(ec_process) void ec_process(int frames) {
    if (frames > kMaxFrames) frames = kMaxFrames;
    if (!synth || frames <= 0) return;
    synth->BeginBlock(frames);
    synth->Render(outL, outR, frames);
    for (int i = 0; i < frames; ++i) {
        const double a = outL[i] < 0 ? -outL[i] : outL[i], b = outR[i] < 0 ? -outR[i] : outR[i];
        if (a > peakL) peakL = a;
        if (b > peakR) peakR = b;
    }
}
EC_EXPORT(ec_out_l) float *ec_out_l() { return outL; }
EC_EXPORT(ec_out_r) float *ec_out_r() { return outR; }
EC_EXPORT(ec_peak_l) double ec_peak_l() { const double p = peakL; peakL = 0; return p; }
EC_EXPORT(ec_peak_r) double ec_peak_r() { const double p = peakR; peakR = 0; return p; }
// bit i = voice i is sounding (held or releasing)
EC_EXPORT(ec_voice_mask) unsigned ec_voice_mask() {
    if (!synth) return 0;
    const uint64_t s = synth->VoiceStates();
    unsigned m = 0;
    for (int i = 0; i < 32; ++i) if ((s >> (2 * i)) & 3) m |= 1u << i;
    return m;
}
}
