// SFML-Sound-Entsprechung mit den unveränderten WAV-Dateien.
Sound.sound_buffers = [];
Sound.sound_players = [];
Sound.pending = new Set();

Sound.Init = function Init() {
    Sound.sound_buffers.length = 25;
    Sound.sound_players.length = 25;
};

Sound.LoadSound = function LoadSound(sound) {
    if (Soundzustand === -1) return;
    const old = Sound.sound_players[sound];
    if (old) { old.pause(); old.currentTime = 0; }
    const audio = new Audio("assets/" + Wav[sound].Dateiname);
    audio.preload = "auto";
    audio.volume = Wav[sound].Volume / 100;
    audio.loop = Wav[sound].Loop;
    Sound.sound_buffers[sound] = audio;
    Sound.sound_players[sound] = audio;
};

Sound.PlaySound = function PlaySound(sound, volume) {
    // Volume wird absichtlich wie im aktuellen Original nicht angewendet.
    const player = Sound.sound_players[sound];
    if (sound === 0 || Soundzustand <= 0 || !player) return;
    if (!player.paused && !player.ended) return;
    const promise = player.play();
    if (promise) promise.catch(() => Sound.pending.add(sound));
};

Sound.StopSound = function StopSound(sound) {
    const player = Sound.sound_players[sound];
    if (sound === 0 || Soundzustand <= 0 || !player) return;
    player.pause();
    player.currentTime = 0;
    Sound.pending.delete(sound);
};

Sound.Unlock = function Unlock() {
    for (const sound of Array.from(Sound.pending)) {
        const player = Sound.sound_players[sound];
        if (!player) { Sound.pending.delete(sound); continue; }
        const promise = player.play();
        if (promise) promise.then(() => Sound.pending.delete(sound)).catch(() => {});
    }
};
