import SoundDialog from "../assets/music/dialog-sound.mp3";

// Controle global: começa desativado até o usuário ativar no botão do menu
let musicaLiberada: boolean = false;
let musicaFinalAtiva: boolean = false;

// Musicas
let musica: HTMLAudioElement | null = null;
let musicaAtual: string | null = null;
let musicaOn: boolean = false;
let volumeSalvo: number = 0.7;

const VOLUME_PADRAO = 0.7;

export function isMusicaLiberada(): boolean {
  return musicaLiberada;
}

export function isMusicaFinalAtiva(): boolean {
  return musicaFinalAtiva;
}

export function setMusicaLiberada(ativo: boolean): void {
  musicaLiberada = ativo;

  if (!ativo) {
    if (musica) {
      musica.pause();
    }
    musicaOn = false;
    return;
  }

  if (musica && musica.paused) {
    musica.volume = volumeSalvo > 0 ? volumeSalvo : VOLUME_PADRAO;
    void musica.play().catch(() => {});
    musicaOn = true;
  }
}

export function setVolumeMusica(volume: number): void {
  const v = Math.max(0, Math.min(1, volume));
  if (v > 0) {
    volumeSalvo = v;
  }
  if (musica) {
    musica.volume = v;
  }
}

export function getVolumeMusica(): number {
  return musica ? musica.volume : volumeSalvo;
}

export function isMusicaTocando(): boolean {
  return Boolean(musica && !musica.paused && musicaOn);
}

export function isMusicaPausadaNoPause(): boolean {
  return !musica || musica.paused || musica.volume === 0 || !musicaLiberada;
}

export async function alternarMusicaNoPause(
  fallbackMusic?: string,
  loop: boolean = true,
  volume?: number,
): Promise<boolean> {
  const volumeAlvo =
    volume !== undefined
      ? Math.max(0, Math.min(1, volume))
      : volumeSalvo > 0
        ? volumeSalvo
        : VOLUME_PADRAO;

  if (!musica) {
    if (!fallbackMusic) return false;
    musicaLiberada = true;
    await ativarMusica(fallbackMusic, loop, volumeAlvo);
    return isMusicaTocando() && getVolumeMusica() > 0;
  }

  const estaMutadaOuParada =
    musica.paused || musica.volume === 0 || !musicaLiberada;

  if (estaMutadaOuParada) {
    musicaLiberada = true;
    musica.volume = volumeSalvo > 0 ? volumeSalvo : VOLUME_PADRAO;
    if (musica.paused) {
      await musica.play().catch(() => {});
    }
    musicaOn = true;
    return true;
  }

  if (musica.volume > 0) {
    volumeSalvo = musica.volume;
  }
  musica.volume = 0; // continua em loop, volume 0
  return false;
}

export async function ativarMusica(
  music: string,
  loop: boolean = false,
  volume?: number,
  isFinal: boolean = false,
): Promise<void> {
  const volumeAlvo =
    volume !== undefined ? Math.max(0, Math.min(1, volume)) : VOLUME_PADRAO;

  volumeSalvo = volumeAlvo;

  const ehFinal =
    isFinal ||
    music.toLowerCase().includes("final_bom") ||
    music.toLowerCase().includes("final_ruim");

  if (!musica) {
    musica = new Audio(music);
    musica.volume = volumeAlvo;
    musicaAtual = music;
    musicaFinalAtiva = ehFinal;
  } else if (musicaAtual !== music) {
    if (musicaFinalAtiva && !ehFinal) {
      musica.loop = true;
      if (musicaLiberada && musica.paused) {
        musica.volume = volumeAlvo;
        await musica.play().catch(() => {});
        musicaOn = true;
      }
      return;
    }

    musica.pause();
    musica.src = music;
    musica.currentTime = 0;
    musica.load();
    musica.volume = volumeAlvo;
    musicaAtual = music;
    musicaFinalAtiva = ehFinal;
    musicaOn = false;
  } else {
    musica.volume = volumeAlvo;
  }

  musica.loop = loop;

  if (!musicaLiberada) {
    musica.pause();
    musicaOn = false;
    return;
  }

  if (!musicaOn || musica.paused) {
    if (musica.currentTime === 0 || musica.ended) {
      musica.currentTime = 0;
    }
    await musica.play().catch(() => {});
    musicaOn = true;
    console.log("Música ativada:", music);
  } else {
    musica.pause();
    musicaOn = false;
    console.log("Música pausada!");
  }
}

export function pararMusica(): void {
  if (musica) {
    musica.pause();
    musica.currentTime = 0;
    musicaOn = false;
  }
}

// Som do dialogo
let sound: HTMLAudioElement | null = null;
let soundOn: boolean = false;
let volumeDialogoSalvo: number = 1;

export function setVolumeDialogo(volume: number): void {
  const v = Math.max(0, Math.min(1, volume));
  if (v > 0) {
    volumeDialogoSalvo = v;
  }
  if (sound) {
    sound.volume = v;
  }
}

export async function iniciarSomDialogo(): Promise<void> {
  if (!sound) {
    sound = new Audio(SoundDialog);
    sound.volume = volumeDialogoSalvo;
  }

  if (!sound.paused) return;

  void sound.play().catch(() => {});
  soundOn = true;
}

export function pausarSomDialogo(): void {
  if (sound) {
    sound.pause();
    sound.currentTime = 0;
    soundOn = false;
  }
}

// Efeitos sonoros (ex: celular)
let somAtual: HTMLAudioElement | null = null;
let volumeSomSalvo: number = 1;

export function setVolumeSom(volume: number): void {
  const v = Math.max(0, Math.min(1, volume));
  if (v > 0) {
    volumeSomSalvo = v;
  }
  if (somAtual) {
    somAtual.volume = v;
  }
}

export function silenciarSonsPause(silenciar: boolean): void {
  if (silenciar) {
    if (sound && sound.volume > 0) volumeDialogoSalvo = sound.volume;
    if (somAtual && somAtual.volume > 0) volumeSomSalvo = somAtual.volume;

    setVolumeDialogo(0);
    setVolumeSom(0);
  } else {
    setVolumeDialogo(volumeDialogoSalvo > 0 ? volumeDialogoSalvo : 1);
    setVolumeSom(volumeSomSalvo > 0 ? volumeSomSalvo : 1);
  }
}

export function iniciarSom(som: string, loop: boolean = false): HTMLAudioElement {
  if (somAtual) {
    somAtual.pause();
    somAtual.currentTime = 0;
  }

  const audio = new Audio(som);
  audio.volume = volumeSomSalvo;
  audio.loop = loop;
  void audio.play().catch(() => {});
  somAtual = audio;

  return audio;
}

export function pausarSom(audio?: HTMLAudioElement | null): void {
  const alvo = audio ?? somAtual;
  if (alvo) {
    alvo.pause();
    alvo.currentTime = 0;
    if (alvo === somAtual) {
      somAtual = null;
    }
  }
}