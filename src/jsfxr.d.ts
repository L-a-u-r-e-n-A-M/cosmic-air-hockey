declare module 'jsfxr' {
    export const sfxr: {
        generate: (preset: string, options?: Record<string, any>) => Record<string, any>;
        play: (sound: Record<string, any> | string) => void;
        toAudio: (sound: Record<string, any> | string) => HTMLAudioElement;
        toWave: (sound: Record<string, any> | string) => { dataURI: string; wav: Uint8Array };
    };
}