import dialogosData from "../../lib/data/dialogos.json";
import { intervalo } from "#lib/modules/intervalo.svelte.ts";
import { iniciarSomDialogo, pausarSomDialogo } from "./musica.svelte";

export type FalaDialogo = {
  personagem: string;
  texto: string;
};

export type CenaDialogoKey = keyof typeof dialogosData;

export type OpcoesReproducao = {
  velocidadeLetraMs: number;
  delayConfirmarMs: number;
  onFim: (proximaRota: string | undefined) => Promise<void> | void;
};

export class ControladorDialogo {
  ativo = $state(false);
  personagem = $state("");
  textoVisivel = $state("");
  aguardandoEnter = $state(false);

  private resolverEspera: (() => void) | null = null;
  private confirmando = false;
  private execucaoId = 0;

  obterCena(cena: CenaDialogoKey) {
    return dialogosData[cena];
  }

  private esperar(ms: number, idAtual: number) {
    return new Promise<boolean>((resolve) => {
      setTimeout(() => resolve(idAtual === this.execucaoId), ms);
    });
  }

  private esperarEnter(idAtual: number) {
    return new Promise<boolean>((resolve) => {
      this.aguardandoEnter = true;
      this.resolverEspera = () => {
        this.resolverEspera = null;
        this.aguardandoEnter = false;
        resolve(idAtual === this.execucaoId);
      };
    });
  }

  async confirmarEnter(delayMs = 700) {
    if (!this.aguardandoEnter || this.confirmando) return;

    this.confirmando = true;
    const idAtual = this.execucaoId;

    if (delayMs > 0) await intervalo(delayMs);

    this.confirmando = false;
    if (idAtual === this.execucaoId && this.resolverEspera) {
      this.resolverEspera();
    }
  }

  cancelar() {
    this.execucaoId++;
    this.ativo = false;
    this.aguardandoEnter = false;
    this.textoVisivel = "";
    this.personagem = "";
    this.confirmando = false;
    this.resolverEspera = null;
    pausarSomDialogo();
  }

  async reproduzir(cena: CenaDialogoKey, opcoes: OpcoesReproducao) {
    const dados = dialogosData[cena];
    if (!dados) return;

    this.cancelar();
    const idAtual = this.execucaoId;
    const velocidade = opcoes.velocidadeLetraMs;

    this.ativo = true;

    for (const fala of dados.falas) {
      this.personagem = fala.personagem;
      this.textoVisivel = "";
      iniciarSomDialogo();

      for (const letra of fala.texto) {
        this.textoVisivel += letra;
        if (!(await this.esperar(velocidade, idAtual))) return;
      }

      if (!(await this.esperar(100, idAtual))) return;
      pausarSomDialogo();

      if (!(await this.esperar(500, idAtual))) return;
      if (!(await this.esperarEnter(idAtual))) return;
    }

    this.ativo = false;
    this.personagem = "";
    this.textoVisivel = "";

    const proximaRota =
      "aoTerminarRota" in dados ? dados.aoTerminarRota : undefined;
    await opcoes.onFim(proximaRota);
  }
}

export const dialogo = new ControladorDialogo();