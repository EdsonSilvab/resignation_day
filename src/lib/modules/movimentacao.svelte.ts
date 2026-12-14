import * as Input from "./inputs.svelte";
import {
  colisaoObjetos,
  colisaoCenario,
  colisaoObj,
  colisaoPersonagem,
} from "./colisoes.svelte";
import { interacoes, estado } from "./interacoes.svelte";
import type { Funcionario, Personagens, Player } from "./personagens.svelte";

// 0 = baixo, 1 = esquerda, 2 = direita, 3 = cima
export type DirecaoSprite = 0 | 1 | 2 | 3;

export type DirecaoMovimento = {
  dx: number;
  dy: number;
  dirSprite: DirecaoSprite;
};

export type IndicesInteracao = {
  bebedouro: number | null;
  cafeteira: number | null;
  papelDicas: number | null;
};

export type ConfigCenaMovimento = {
  spriteW: number;
  spriteH: number;
  paredeAltura: number;
  margemLateral: number;
  passoPlayerMs: number;
  passoFuncMs: number;
  indicesInteracao: IndicesInteracao;
};

export type RefsInteracaoOffice = {
  bebedouro: HTMLDivElement | null;
  cafeteira: HTMLDivElement | null;
  papelDicas: HTMLDivElement | null;
  interagir: boolean;
};

export type ResultadoMoverPlayer = {
  colisaoPersonagens: string;
  buttonEventE: boolean;
};

export type ParametrosMoverPlayer = {
  player: Player;
  playerDiv: HTMLDivElement;
  playerHitbox: HTMLDivElement;
  funcionarioHitbox: HTMLDivElement;
  cenario: HTMLDivElement;
  dialogoAtivo: boolean;
  refs: RefsInteracaoOffice;
};

export type ParametrosMoverFuncionario = {
  funcionario: Funcionario;
  funcionarioDiv: HTMLDivElement;
  funcionarioHitbox: HTMLDivElement;
  playerHitbox: HTMLDivElement;
  cenario: HTMLDivElement;
  dialogoAtivo: boolean;
};

export const DIRECOES_POSSIVEIS: DirecaoMovimento[] = [
  { dx: 0, dy: 1, dirSprite: 0 },
  { dx: -1, dy: 0, dirSprite: 1 },
  { dx: 1, dy: 0, dirSprite: 2 },
  { dx: 0, dy: -1, dirSprite: 3 },
];

export const CONFIG_PADRAO: ConfigCenaMovimento = {
  spriteW: 72,
  spriteH: 96,
  paredeAltura: 64,
  margemLateral: 18,
  passoPlayerMs: 180,
  passoFuncMs: 200,
  indicesInteracao: {
    bebedouro: 6,
    cafeteira: 13,
    papelDicas: 17,
  },
};

export class ControladorMovimento {
  playerDir: DirecaoSprite = $state(0);
  playerFrame: number = $state(0);
  funcDir: DirecaoSprite = $state(0);
  funcFrame: number = $state(0);

  private ultimoPassoPlayer = 0;
  private ultimoPassoFunc = 0;

  private direcaoX = 0;
  private direcaoY = 0;
  private proximaDirecao = 0;
  private bloqueioTrocaDirecaoAte = 0;

  private alvoInteracao: "bebedouro" | "cafeteira" | null = null;
  private cfg: ConfigCenaMovimento;

  constructor(config: ConfigCenaMovimento = CONFIG_PADRAO) {
    this.cfg = {
      spriteW: config.spriteW,
      spriteH: config.spriteH,
      paredeAltura: config.paredeAltura,
      margemLateral: config.margemLateral,
      passoPlayerMs: config.passoPlayerMs,
      passoFuncMs: config.passoFuncMs,
      indicesInteracao: {
        bebedouro: config.indicesInteracao.bebedouro,
        cafeteira: config.indicesInteracao.cafeteira,
        papelDicas: config.indicesInteracao.papelDicas,
      },
    };
  }

  resetarIA() {
    this.direcaoX = 0;
    this.direcaoY = 0;
    this.proximaDirecao = 0;
    this.bloqueioTrocaDirecaoAte = 0;
  }

  atualizarFramePlayer(andou: boolean, agora: number) {
    if (!andou) {
      if (this.playerFrame !== 0) this.playerFrame = 0;
      return;
    }
    if (agora - this.ultimoPassoPlayer >= this.cfg.passoPlayerMs) {
      this.playerFrame = (this.playerFrame + 1) % 4;
      this.ultimoPassoPlayer = agora;
    }
  }

  atualizarFrameFunc(andou: boolean, agora: number) {
    if (!andou) {
      if (this.funcFrame !== 0) this.funcFrame = 0;
      return;
    }
    if (agora - this.ultimoPassoFunc >= this.cfg.passoFuncMs) {
      this.funcFrame = (this.funcFrame + 1) % 4;
      this.ultimoPassoFunc = agora;
    }
  }

  limitarNaCena(
    entidade: Personagens,
    cenario: HTMLDivElement,
    hitbox: HTMLDivElement | null,
  ) {
    const maxX = Math.max(
      0,
      cenario.clientWidth - this.cfg.spriteW + this.cfg.margemLateral,
    );
    const minX = -this.cfg.margemLateral;

    const maxY = Math.max(0, cenario.clientHeight - this.cfg.spriteH);
    const offsetTopo = hitbox ? Math.max(0, hitbox.offsetTop) : 0;
    const minY = Math.max(0, this.cfg.paredeAltura - offsetTopo);

    if (entidade.positionX < minX) entidade.positionX = minX;
    if (entidade.positionX > maxX) entidade.positionX = maxX;
    if (entidade.positionY < minY) entidade.positionY = minY;
    if (entidade.positionY > maxY) entidade.positionY = maxY;
  }

  aplicarZIndex(elemento: HTMLDivElement, posY: number) {
    const zIndex = (
      Math.floor((posY + this.cfg.spriteH) / 8) * 8 +
      100
    ).toString();
    if (elemento.style.zIndex !== zIndex) {
      elemento.style.zIndex = zIndex;
    }
  }
  
  

  encararUmAoOutro(player: Player, funcionario: Funcionario) {
    const dx = funcionario.positionX - player.positionX;
    const dy = funcionario.positionY - player.positionY;

    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) {
        this.playerDir = 2;
        this.funcDir = 1;
      } else {
        this.playerDir = 1;
        this.funcDir = 2;
      }
    } else {
      if (dy > 0) {
        this.playerDir = 0;
        this.funcDir = 3;
      } else {
        this.playerDir = 3;
        this.funcDir = 0;
      }
    }

    this.direcaoX = 0;
    this.direcaoY = 0;
    const agora = performance.now();
    this.atualizarFrameFunc(false, agora);
    this.atualizarFramePlayer(false, agora);
  }

  moverPlayer(params: ParametrosMoverPlayer): ResultadoMoverPlayer {
    const player = params.player;
    const playerDiv = params.playerDiv;
    const playerHitbox = params.playerHitbox;
    const funcionarioHitbox = params.funcionarioHitbox;
    const cenario = params.cenario;
    const dialogoAtivo = params.dialogoAtivo;
    const refs = params.refs;

    const agora = performance.now();
    const colisaoPersonagens = colisaoPersonagem(
      playerHitbox,
      funcionarioHitbox,
    );

    let bloquearDireita = false;
    let bloquearEsquerda = false;
    let bloquearCima = false;
    let bloquearBaixo = false;

    if (dialogoAtivo || estado.dicas) {
      bloquearDireita = true;
      bloquearEsquerda = true;
      bloquearCima = true;
      bloquearBaixo = true;
    }

    const colidiuCenario = colisaoCenario(cenario, playerHitbox);

    const idxBebedouro = this.cfg.indicesInteracao.bebedouro;
    const idxCafeteira = this.cfg.indicesInteracao.cafeteira;
    const idxPapel = this.cfg.indicesInteracao.papelDicas;

    let encostouBebedouro = false;
    let encostouCafeteira = false;
    let encostouPapel = false;

    for (let i = 0; i < colisaoObj.length; i++) {
      const colidiu = colisaoObjetos(colisaoObj[i], playerHitbox);

      if (idxBebedouro !== null && i === idxBebedouro) {
        encostouBebedouro = colidiu !== "";
      }
      if (idxCafeteira !== null && i === idxCafeteira) {
        encostouCafeteira = colidiu !== "";
      }
      if (idxPapel !== null && i === idxPapel) {
        encostouPapel = colidiu !== "";
      }

      if (colidiu === "Colidiu direita") bloquearDireita = true;
      if (colidiu === "Colidiu esquerda") bloquearEsquerda = true;
      if (colidiu === "Colidiu cima") bloquearCima = true;
      if (colidiu === "Colidiu baixo") bloquearBaixo = true;
    }

    if (idxBebedouro !== null) {
      if (this.alvoInteracao === "bebedouro" && !encostouBebedouro) {
        this.alvoInteracao = null;
      } else if (
        this.alvoInteracao === null &&
        encostouBebedouro &&
        estado.curaLiberada
      ) {
        this.alvoInteracao = "bebedouro";
      }
      interacoes.bebedouro =
        this.alvoInteracao === "bebedouro" && estado.curaLiberada;

      if (refs.bebedouro) {
        refs.bebedouro.style.filter = interacoes.bebedouro
          ? "brightness(1.2)"
          : encostouBebedouro && !estado.curaLiberada
            ? "brightness(0.6)"
            : "brightness(1)";
      }
    } else {
      interacoes.bebedouro = false;
    }

    if (idxCafeteira !== null) {
      if (this.alvoInteracao === "cafeteira" && !encostouCafeteira) {
        this.alvoInteracao = null;
      } else if (
        this.alvoInteracao === null &&
        encostouCafeteira &&
        estado.curaLiberada &&
        !refs.interagir
      ) {
        this.alvoInteracao = "cafeteira";
      }
      interacoes.cafeteira =
        this.alvoInteracao === "cafeteira" &&
        estado.curaLiberada &&
        !refs.interagir;

      if (refs.cafeteira) {
        refs.cafeteira.style.filter = interacoes.cafeteira
          ? "brightness(1.2)"
          : encostouCafeteira && !estado.curaLiberada
            ? "brightness(0.6)"
            : "brightness(1)";
      }
    } else {
      interacoes.cafeteira = false;
    }

    if (idxPapel !== null) {
      interacoes.papel_dicas =
        encostouPapel && !estado.dicas && !refs.interagir;

      if (refs.papelDicas) {
        refs.papelDicas.style.filter = interacoes.papel_dicas
          ? "brightness(1.2)"
          : encostouPapel && !estado.dicas
            ? "brightness(0.6)"
            : "brightness(1)";
      }
    } else {
      interacoes.papel_dicas = false;
    }

    if (colidiuCenario.includes("Colidiu direita")) bloquearDireita = true;
    if (colidiuCenario.includes("Colidiu esquerda")) bloquearEsquerda = true;
    if (colidiuCenario.includes("Colidiu cima")) bloquearCima = true;
    if (colidiuCenario.includes("Colidiu baixo")) bloquearBaixo = true;

    if (colisaoPersonagens === "Colidiu direita") bloquearDireita = true;
    if (colisaoPersonagens === "Colidiu esquerda") bloquearEsquerda = true;
    if (colisaoPersonagens === "Colidiu cima") bloquearCima = true;
    if (colisaoPersonagens === "Colidiu baixo") bloquearBaixo = true;

    let andou = false;

    if (Input.direita && !bloquearDireita) {
      player.positionX += player.velocidade;
      if (this.playerDir !== 2) this.playerDir = 2;
      andou = true;
    }
    if (Input.esquerda && !bloquearEsquerda) {
      player.positionX -= player.velocidade;
      if (this.playerDir !== 1) this.playerDir = 1;
      andou = true;
    }
    if (Input.cima && !bloquearCima) {
      player.positionY -= player.velocidade;
      if (this.playerDir !== 3) this.playerDir = 3;
      andou = true;
    }
    if (Input.baixo && !bloquearBaixo) {
      player.positionY += player.velocidade;
      if (this.playerDir !== 0) this.playerDir = 0;
      andou = true;
    }

    this.limitarNaCena(player, cenario, playerHitbox);
    this.atualizarFramePlayer(andou, agora);
    this.aplicarZIndex(playerDiv, player.positionY);

    playerDiv.style.left = Math.round(player.positionX) + "px";
    playerDiv.style.top = Math.round(player.positionY) + "px";

    const buttonEventE =
      (colisaoPersonagens !== "" && !dialogoAtivo) ||
      (interacoes.bebedouro && estado.curaLiberada) ||
      (interacoes.cafeteira && estado.curaLiberada) ||
      (interacoes.papel_dicas && !estado.dicas);

    return { colisaoPersonagens, buttonEventE };
  }

  private aplicarDirecao(
    opcao: DirecaoMovimento | null,
    agora: number,
    duracaoMs = 1200,
  ) {
    if (!opcao) {
      this.direcaoX = 0;
      this.direcaoY = 0;
    } else {
      this.direcaoX = opcao.dx;
      this.direcaoY = opcao.dy;
      if (this.funcDir !== opcao.dirSprite) {
        this.funcDir = opcao.dirSprite;
      }
    }
    this.proximaDirecao = agora + duracaoMs;
  }

  private escolherNovaDirecao(
    agora: number,
    bloqueios: {
      direita: boolean;
      esquerda: boolean;
      cima: boolean;
      baixo: boolean;
    },
    evitarAtual: boolean,
  ) {
    const livres = DIRECOES_POSSIVEIS.filter((op) => {
      if (op.dx > 0 && bloqueios.direita) return false;
      if (op.dx < 0 && bloqueios.esquerda) return false;
      if (op.dy < 0 && bloqueios.cima) return false;
      if (op.dy > 0 && bloqueios.baixo) return false;
      if (evitarAtual && op.dx === this.direcaoX && op.dy === this.direcaoY) {
        return false;
      }
      return true;
    });

    if (livres.length > 0) {
      const escolhida = livres[Math.floor(Math.random() * livres.length)];
      this.aplicarDirecao(
        escolhida,
        agora,
        900 + Math.floor(Math.random() * 700),
      );
      return;
    }

    this.aplicarDirecao(null, agora, 400);
  }

  moverFuncionario(params: ParametrosMoverFuncionario) {
    const funcionario = params.funcionario;
    const funcionarioDiv = params.funcionarioDiv;
    const funcionarioHitbox = params.funcionarioHitbox;
    const playerHitbox = params.playerHitbox;
    const cenario = params.cenario;
    const dialogoAtivo = params.dialogoAtivo;

    const agora = performance.now();

    if (dialogoAtivo) {
      this.atualizarFrameFunc(false, agora);
      return;
    }

    let bloquearDireita = false;
    let bloquearEsquerda = false;
    let bloquearCima = false;
    let bloquearBaixo = false;

    const colisaoPersonagens = colisaoPersonagem(
      funcionarioHitbox,
      playerHitbox,
    );
    const colidiuCenario = colisaoCenario(cenario, funcionarioHitbox);

    for (let i = 0; i < colisaoObj.length; i++) {
      const colidiu = colisaoObjetos(colisaoObj[i], funcionarioHitbox);
      if (colidiu === "Colidiu direita") bloquearDireita = true;
      if (colidiu === "Colidiu esquerda") bloquearEsquerda = true;
      if (colidiu === "Colidiu cima") bloquearCima = true;
      if (colidiu === "Colidiu baixo") bloquearBaixo = true;
    }

    if (colidiuCenario.includes("Colidiu direita")) bloquearDireita = true;
    if (colidiuCenario.includes("Colidiu esquerda")) bloquearEsquerda = true;
    if (colidiuCenario.includes("Colidiu cima")) bloquearCima = true;
    if (colidiuCenario.includes("Colidiu baixo")) bloquearBaixo = true;

    if (colisaoPersonagens === "Colidiu direita") bloquearDireita = true;
    if (colisaoPersonagens === "Colidiu esquerda") bloquearEsquerda = true;
    if (colisaoPersonagens === "Colidiu cima") bloquearCima = true;
    if (colisaoPersonagens === "Colidiu baixo") bloquearBaixo = true;

    const bloqueios = {
      direita: bloquearDireita,
      esquerda: bloquearEsquerda,
      cima: bloquearCima,
      baixo: bloquearBaixo,
    };

    if (
      this.proximaDirecao === 0 ||
      (agora >= this.proximaDirecao && agora >= this.bloqueioTrocaDirecaoAte)
    ) {
      this.escolherNovaDirecao(agora, bloqueios, false);
    }

    let andouFunc = false;
    let bateu = false;

    if (this.direcaoX > 0) {
      if (!bloquearDireita) {
        funcionario.positionX += this.direcaoX * funcionario.velocidade;
        if (this.funcDir !== 2) this.funcDir = 2;
        andouFunc = true;
      } else {
        funcionario.positionX -= 2;
        bateu = true;
      }
    } else if (this.direcaoX < 0) {
      if (!bloquearEsquerda) {
        funcionario.positionX += this.direcaoX * funcionario.velocidade;
        if (this.funcDir !== 1) this.funcDir = 1;
        andouFunc = true;
      } else {
        funcionario.positionX += 2;
        bateu = true;
      }
    }

    if (this.direcaoY < 0) {
      if (!bloquearCima) {
        funcionario.positionY += this.direcaoY * funcionario.velocidade;
        if (this.funcDir !== 3) this.funcDir = 3;
        andouFunc = true;
      } else {
        funcionario.positionY += 2;
        bateu = true;
      }
    } else if (this.direcaoY > 0) {
      if (!bloquearBaixo) {
        funcionario.positionY += this.direcaoY * funcionario.velocidade;
        if (this.funcDir !== 0) this.funcDir = 0;
        andouFunc = true;
      } else {
        funcionario.positionY -= 2;
        bateu = true;
      }
    }

    if (bateu && agora >= this.bloqueioTrocaDirecaoAte) {
      this.bloqueioTrocaDirecaoAte = agora + 220;
      this.escolherNovaDirecao(agora, bloqueios, true);
    }

    this.limitarNaCena(funcionario, cenario, funcionarioHitbox);
    this.atualizarFrameFunc(andouFunc, agora);
    this.aplicarZIndex(funcionarioDiv, funcionario.positionY);

    funcionarioDiv.style.left = Math.round(funcionario.positionX) + "px";
    funcionarioDiv.style.top = Math.round(funcionario.positionY) + "px";
  }
}