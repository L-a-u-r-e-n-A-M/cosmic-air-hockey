import { sfxr } from "jsfxr";

const goalObj = {
    "oldParams": true,
    "wave_type": 1,
    "p_env_attack": 0.253,
    "p_env_sustain": 0,
    "p_env_punch": 0.304,
    "p_env_decay": 0.522,
    "p_base_freq": 0.634,
    "p_freq_limit": 0,
    "p_freq_ramp": 0,
    "p_freq_dramp": 0,
    "p_vib_strength": 0,
    "p_vib_speed": 0,
    "p_arp_mod": 0.202,
    "p_arp_speed": 0.484,
    "p_duty": 0.313,
    "p_duty_ramp": -0.403,
    "p_repeat_speed": 0,
    "p_pha_offset": 0,
    "p_pha_ramp": 0,
    "p_lpf_freq": 1,
    "p_lpf_ramp": 0,
    "p_lpf_resonance": 0,
    "p_hpf_freq": 0,
    "p_hpf_ramp": 0,
    "sound_vol": 0.25,
    "sample_rate": 44100,
    "sample_size": 8
}

const collisionObj = {
    "oldParams": true,
    "wave_type": 3,
    "p_env_attack": 0.058,
    "p_env_sustain": 0.408,
    "p_env_punch": 0.626,
    "p_env_decay": 0.34746413604624016,
    "p_base_freq": 0.088,
    "p_freq_limit": 0,
    "p_freq_ramp": 0.08820636658164369,
    "p_freq_dramp": 0,
    "p_vib_strength": 0.215,
    "p_vib_speed": 0,
    "p_arp_mod": -0.721,
    "p_arp_speed": 0,
    "p_duty": 0,
    "p_duty_ramp": 0,
    "p_repeat_speed": 0,
    "p_pha_offset": -0.207,
    "p_pha_ramp": -0.208,
    "p_lpf_freq": 1,
    "p_lpf_ramp": 0,
    "p_lpf_resonance": 0,
    "p_hpf_freq": 0,
    "p_hpf_ramp": 0,
    "sound_vol": 0.25,
    "sample_rate": 8000,
    "sample_size": 8
}

const goalSound = sfxr.toAudio(goalObj);
const collisionSound = sfxr.toAudio(collisionObj);

export {goalSound, collisionSound}
