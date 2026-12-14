import { goto } from "$app/navigation";
import { intervalo } from "#lib/modules/intervalo.svelte.ts";
import { dialogo } from "./dialogo.svelte";
import { ativarMusica, pararMusica, iniciarSom } from "./musica.svelte";

export type DialogoId = Parameters<typeof dialogo.reproduzir>[0];

export interface AtaqueBatalha {
  name: string;
  desc: string;
  dano: number;
}

export interface LutadorEstado {
  nome?: string;
  vida: number;
  velocidade?: number;
  positionX?: number;
  positionY?: number;
  ataques: AtaqueBatalha[];
}

export interface ConfigBatalha {
  protagonista: LutadorEstado;
  funcionario: LutadorEstado;
  nomeProtagonista?: string;
  nomeFuncionario?: string;
  musicaBatalha: string;
  musicaDialogoPosLuta: string;
  somDano: string;
  dialogoPosVitoriaId: DialogoId;
  rotaSkipPosVitoria: string;
  rotaGameOver?: string;
  delayPosLutaMs?: number;
  textoInicial?: string;
  onVitoria?: (proximaRota?: string) => Promise<void> | void;
  onNocaute?: () => void;

  // pra luta_3
  pausaPreTransicaoMs?: number;
  velocidadeLetraMs?: number;
  onFimDialogo?: () => Promise<void> | void;
}

export class ControladorBatalha {
  private config: ConfigBatalha;

  private musicaParada = false;
  private musicaDialogoAtiva = false;

  selected = $state(0);
  levouHit = $state(false);
  playerLevouHit = $state(false);
  playerAtacando = $state(false);
  funcionarioAtacando = $state(false);
  golpePesado = $state(false);
  hitstopAtivo = $state(false);
  turnoEmAndamento = $state(false);
  danoEfeito: number | null = $state(null);
  playerDamagePopup: number | null = $state(null);
  battleLog = $state("");

  ocultarHudVitoria = $state(false);
  transicaoMorteInimigo = $state(false);
  transicaoFimAtiva = $state(false);
  protagonistaDerrotado = $state(false);
  funcionarioCaindoNoFim = $state(false);

  constructor(config: ConfigBatalha) {
    this.config = {
      delayPosLutaMs: 450,
      rotaGameOver: "/game_over",
      ...config,
    };
    this.battleLog =
      config.textoInicial ??
      `${this.nomeFuncionario} bloqueia o seu caminho! Escolha seu golpe:`;
  }

  get nomeProtagonista(): string {
    return this.config.nomeProtagonista ?? this.config.protagonista.nome ?? "Nolan";
  }

  get nomeFuncionario(): string {
    return this.config.nomeFuncionario ?? this.config.funcionario.nome ?? "Funcionário";
  }

  get hpInimigoCor(): string {
    const vida = this.config.funcionario.vida;
    return vida > 50 ? "#2ecc71" : vida > 20 ? "#f1c40f" : "#e74c3c";
  }

  get hpProtagonistaCor(): string {
    const vida = this.config.protagonista.vida ?? 100;
    return vida > 50 ? "#2ecc71" : vida > 20 ? "#f1c40f" : "#e74c3c";
  }

  get modoAdrenalina(): boolean {
    const vidaPlayer = this.config.protagonista.vida ?? 100;
    const vidaFunc = this.config.funcionario.vida;
    return (
      !dialogo.ativo &&
      !this.ocultarHudVitoria &&
      (vidaPlayer <= 30 || vidaFunc <= 30)
    );
  }

  async iniciarMusicaBatalha() {
    this.musicaParada = false;
    this.musicaDialogoAtiva = false;
    await ativarMusica(this.config.musicaBatalha, true);
  }

  pararMusicaBatalha() {
    if (this.musicaParada) return;
    this.musicaParada = true;
    pararMusica();
  }

  async iniciarMusicaDialogoPosLuta() {
    if (this.musicaDialogoAtiva) return;
    this.musicaDialogoAtiva = true;
    this.musicaParada = false;
    pararMusica();
    await ativarMusica(this.config.musicaDialogoPosLuta, true);
  }

  pararMusicaDialogoPosLuta() {
    if (!this.musicaDialogoAtiva) return;
    this.musicaDialogoAtiva = false;
    this.musicaParada = true;
    pararMusica();
  }

  encerrarTudo() {
    dialogo.cancelar();
    this.pararMusicaBatalha();
    this.pararMusicaDialogoPosLuta();
  }

  async dispararHitstop(duracaoMs = 85) {
    this.hitstopAtivo = true;
    await intervalo(duracaoMs);
    this.hitstopAtivo = false;
  }

  resetarStatus() {
    this.protagonistaDerrotado = false;
    this.funcionarioCaindoNoFim = false;
    this.ocultarHudVitoria = false;
    this.transicaoMorteInimigo = false;
    this.levouHit = false;
    this.playerLevouHit = false;
    this.danoEfeito = null;
    this.playerDamagePopup = null;
    this.turnoEmAndamento = false;
    this.golpePesado = false;
    this.hitstopAtivo = false;
  }

  private async iniciarDialogoPosLuta() {
    const delay = this.config.delayPosLutaMs ?? 450;
    this.pararMusicaBatalha();

    await intervalo(450);
    await this.dispararHitstop(160);
    await intervalo(this.config.pausaPreTransicaoMs ?? 450);

    this.ocultarHudVitoria = true;
    this.transicaoMorteInimigo = true;
    await intervalo(700);

    await this.iniciarMusicaDialogoPosLuta();
    await intervalo(500);
    this.transicaoMorteInimigo = false;

    await dialogo.reproduzir(this.config.dialogoPosVitoriaId, {
      velocidadeLetraMs: this.config.velocidadeLetraMs ?? 42,
      delayConfirmarMs: delay,
      onFim: async (proximaRota) => {
        if (this.config.onFimDialogo) {
          await this.config.onFimDialogo();
          return;
        }

        if (this.config.onVitoria) {
          await this.config.onVitoria(proximaRota);
          return;
        }

        await intervalo(950);
        this.funcionarioCaindoNoFim = true;
        await intervalo(450);

        this.transicaoFimAtiva = true;
        await intervalo(1600);

        this.pararMusicaDialogoPosLuta();
        this.resetarStatus();
        if (proximaRota) await goto(proximaRota);
      },
    });
  }

  async atacar(index: number) {
    const { protagonista, funcionario, somDano, rotaGameOver } = this.config;
    const vidaPlayerAtual = protagonista.vida ?? 100;

    if (
      this.turnoEmAndamento ||
      dialogo.ativo ||
      this.transicaoMorteInimigo ||
      this.transicaoFimAtiva ||
      this.protagonistaDerrotado ||
      funcionario.vida <= 0 ||
      vidaPlayerAtual <= 0
    ) {
      return;
    }

    this.turnoEmAndamento = true;
    this.selected = index;

    const attack = protagonista.ataques[this.selected];
    this.golpePesado = (attack.dano ?? 0) >= 0.35;

    this.playerAtacando = true;
    await intervalo(320);

    const dano = Math.max(5, Math.floor(funcionario.vida * attack.dano));
    iniciarSom(somDano, false);
    funcionario.vida = Math.max(0, funcionario.vida - dano);

    this.danoEfeito = dano;
    this.levouHit = true;

    await this.dispararHitstop(this.golpePesado ? 130 : 85);
    this.playerAtacando = false;

    if (funcionario.vida <= 0) {
      this.pararMusicaBatalha();
      this.battleLog = `${this.nomeProtagonista} usou ${attack.name}! ${this.nomeFuncionario.toUpperCase()} foi NOCAUTEADO!`;
      this.config.onNocaute?.();

      await intervalo(1200);
      this.levouHit = false;
      this.danoEfeito = null;
      this.golpePesado = false;

      await this.iniciarDialogoPosLuta();
      return;
    }

    this.battleLog = this.golpePesado
      ? `${this.nomeProtagonista} usou ${attack.name}! (-${dano} HP)`
      : `${this.nomeProtagonista} usou ${attack.name}! ${attack.desc} (-${dano} HP)`;

    await intervalo(260);
    this.levouHit = false;
    this.danoEfeito = null;
    this.golpePesado = false;

    await intervalo(900);

    if ((protagonista.vida ?? 100) <= 0 || this.protagonistaDerrotado) {
      this.turnoEmAndamento = false;
      return;
    }

    this.funcionarioAtacando = true;
    const ataqueInimigo =
      funcionario.ataques[Math.floor(Math.random() * funcionario.ataques.length)];
    const danoInimigo = Math.max(
      5,
      Math.floor((protagonista.vida ?? 100) * ataqueInimigo.dano),
    );

    await intervalo(480);
    iniciarSom(somDano, false);

    const novaVidaPlayer = Math.max(0, (protagonista.vida ?? 100) - danoInimigo);
    protagonista.vida = novaVidaPlayer;

    this.playerDamagePopup = danoInimigo;
    this.playerLevouHit = true;

    await this.dispararHitstop(110);

    if (novaVidaPlayer <= 0) {
      this.pararMusicaBatalha();
      this.protagonistaDerrotado = true;
      this.battleLog = `${this.nomeFuncionario} usou ${ataqueInimigo.name}! ${this.nomeProtagonista} foi derrotado... Game Over!`;
      await intervalo(1300);
      this.resetarStatus();
      if (rotaGameOver) await goto(rotaGameOver);
      return;
    }

    this.battleLog = `${this.nomeFuncionario} usou ${ataqueInimigo.name}! ${ataqueInimigo.desc} (-${danoInimigo} HP)`;

    await intervalo(520);
    this.funcionarioAtacando = false;
    this.playerLevouHit = false;
    this.playerDamagePopup = null;
    this.turnoEmAndamento = false;
  }

  async handleKeydown(e: KeyboardEvent) {
    const delay = this.config.delayPosLutaMs ?? 450;
    if (this.transicaoFimAtiva || this.transicaoMorteInimigo) return;

    if (dialogo.ativo) {
      if (e.key === "Enter" && dialogo.aguardandoEnter) {
        e.preventDefault();
        await dialogo.confirmarEnter(delay);
      }
      return;
    }

    if (this.turnoEmAndamento || this.protagonistaDerrotado) return;

    switch (e.key) {
      case "ArrowRight":
      case "d":
        this.selected = this.selected % 2 === 0 ? this.selected + 1 : this.selected;
        break;
      case "ArrowLeft":
      case "a":
        this.selected = this.selected % 2 === 1 ? this.selected - 1 : this.selected;
        break;
      case "ArrowDown":
      case "s":
        this.selected = this.selected < 2 ? this.selected + 2 : this.selected;
        break;
      case "ArrowUp":
      case "w":
        this.selected = this.selected >= 2 ? this.selected - 2 : this.selected;
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        await this.atacar(this.selected);
        break;
    }
  }
}