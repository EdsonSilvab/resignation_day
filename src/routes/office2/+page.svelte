<script lang="ts">
  import "../../app.css";
  import "./style.css";
  import { goto } from "$app/navigation";
  import { onDestroy, onMount } from "svelte";

  import NolanSpriteImg from "../../lib/assets/personagens/nolanSprite.png";
  import FrankSpriteImg from "../../lib/assets/personagens/frankSprite.png";
  import Office1 from "../../lib/assets/music/office1.mp3"; // ajuste o nome/extensão se necessário
  import DialogBattle from "../../lib/assets/music/DialogBattle.mp3"; // ajuste o nome/extensão se necessário

  import {
    ativarMusica,
    pararMusica,
    iniciarSomDialogo,
    pausarSomDialogo,
  } from "../../lib/modules/musica.svelte";

  import { intervalo } from "#lib/modules/intervalo.svelte.ts";

  import LifeBar from "../../lib/components/LifeBar.svelte";
  import ImgDicas from "../../lib/assets/Dicas01.png";
  import ButtonE from "../../lib/components/ButtonE.svelte";

  import * as Input from "../../lib/modules/inputs.svelte";

  import {
    Funcionario,
    Player,
    frank,
  } from "../../lib/modules/personagens.svelte";

  import {
    colisaoObjetos,
    colisaoCenario,
    colisaoObj,
    colisaoPersonagem,
  } from "../../lib/modules/colisoes.svelte";

  import { interacoes, estado } from "../../lib/modules/interacoes.svelte";
  import SkipDialog from "#lib/components/SkipDialog.svelte";

  const SPRITE_W = 72;
  const SPRITE_H = 96;
  const PAREDE_ALTURA = 64;
  const MARGEM_LATERAL = 18;

  let playerDiv: HTMLDivElement;
  let funcionarioDiv: HTMLDivElement;

  let playerHitbox: HTMLDivElement;
  let funcionarioHitbox: HTMLDivElement;
  let cenario: HTMLDivElement;

  let alvoInteracao: "bebedouro" | "cafeteira" | null = null;
  let bebedouro: HTMLDivElement;
  let cafeteira: HTMLDivElement;

  let player: Player = new Player();
  let funcionario: Funcionario = frank;

  // 0 = baixo, 1 = esquerda, 2 = direita, 3 = cima
  type DirecaoSprite = 0 | 1 | 2 | 3;
  let playerDir: DirecaoSprite = $state(0);
  let playerFrame: number = $state(0);
  let ultimoPassoPlayer = 0;

  let funcDir: DirecaoSprite = $state(0);
  let funcFrame: number = $state(0);
  let ultimoPassoFunc = 0;

  // interacoes
  let interagir = false;
  let buttonEventE = $state(false);
  let ativarDialogo = $state(false);

  // animacoes
  let animationFramePlayer: number;
  let animationFrameFuncionario: number;

  // dialogo
  let dialogoIniciado = false;

  let dialogos = [
    {
      personagem: "FRANK",
      texto: "NOLAN! AINDA BEM QUE TE ENCONTREI. PRECISO FALAR COM VOCÊ.",
    },
    {
      personagem: "NOLAN",
      texto: "SE FOR SOBRE AQUELA PILHA DE RELATÓRIOS, JÁ ESTOU CUIDANDO DELA.",
    },
    {
      personagem: "FRANK",
      texto:
        "HAHAHA! SEMPRE TÃO PRESTATIVO. É EXATAMENTE SOBRE ISSO QUE QUERO FALAR.",
    },
    {
      personagem: "NOLAN",
      texto: "IMAGINO QUE NÃO SEJA PARA ME DAR UM AUMENTO.",
    },
    {
      personagem: "FRANK",
      texto:
        "NA VERDADE, ESTAVA PENSANDO EM TE PASSAR ALGUMAS RESPONSABILIDADES NOVAS.",
    },
    {
      personagem: "NOLAN",
      texto: "RESPONSABILIDADES NOVAS?",
    },
    {
      personagem: "FRANK",
      texto: "SIM! ALGUNS PROJETOS IMPORTANTES VÃO FICAR SOB SUA SUPERVISÃO.",
    },
    {
      personagem: "NOLAN",
      texto: "FRANK, EU ESTAVA PENSANDO EM PEDIR DEMISSÃO.",
    },
    {
      personagem: "FRANK",
      texto: "COMO ASSIM? DEMISSÃO? DE ONDE VEIO ESSA IDEIA?",
    },
    {
      personagem: "NOLAN",
      texto: "PRECISO PASSAR MAIS TEMPO COM MINHA FAMÍLIA.",
    },
    {
      personagem: "FRANK",
      texto:
        "NOLAN, VOCÊ TEM UM BOM EMPREGO AQUI. NÃO É QUALQUER EMPRESA QUE OFERECE ISSO.",
    },
    {
      personagem: "NOLAN",
      texto: "EU SEI. MAS NÃO É SÓ SOBRE O EMPREGO.",
    },
    {
      personagem: "FRANK",
      texto:
        "VOCÊ TEM EXPERIÊNCIA, ESTABILIDADE... SERIA UM ERRO JOGAR TUDO ISSO FORA.",
    },
    {
      personagem: "NOLAN",
      texto: "NÃO ACHO QUE ESTOU JOGANDO NADA FORA.",
    },
    {
      personagem: "FRANK",
      texto: "SEJA REALISTA. ACHA MESMO QUE VAI ENCONTRAR ALGO MELHOR LÁ FORA?",
    },
    {
      personagem: "NOLAN",
      texto: "NÃO SEI. MAS PRECISO TENTAR.",
    },
    {
      personagem: "FRANK",
      texto:
        "O MERCADO NÃO ESTÁ FÁCIL, NOLAN. VOCÊ PODE PASSAR MESES PROCURANDO.",
    },
    {
      personagem: "NOLAN",
      texto: "TALVEZ. MAS PELO MENOS VOU TER TEMPO PARA PROCURAR.",
    },
    {
      personagem: "FRANK",
      texto:
        "OLHA, EU ESTOU TENTANDO TE AJUDAR. A EMPRESA PRECISA DE GENTE COMO VOCÊ.",
    },
    {
      personagem: "NOLAN",
      texto:
        "ENGRAÇADO. PORQUE ULTIMAMENTE PARECE QUE A EMPRESA PRECISA DE TODO O MEU TEMPO.",
    },
    {
      personagem: "FRANK",
      texto: "É ASSIM QUE AS COISAS FUNCIONAM PARA QUEM QUER CRESCER, NOLAN.",
    },
    {
      personagem: "NOLAN",
      texto: "E QUEM QUER VIVER PRECISA TER TEMPO PARA ISSO.",
    },
    {
      personagem: "FRANK",
      texto: "...",
    },
    {
      personagem: "FRANK",
      texto: "PENSE BEM ANTES DE TOMAR UMA DECISÃO DESSAS.",
    },
    {
      personagem: "NOLAN",
      texto: "EU JÁ ESTOU PENSANDO NISSO HÁ MUITO TEMPO.",
    },
    {
      personagem: "FRANK",
      texto: "ENTÃO ESPERO QUE SAIBA O QUE ESTÁ FAZENDO.",
    },
    {
      personagem: "NOLAN",
      texto: "EU TAMBÉM.",
    },
  ];

  let personagem = $state("");
  let continuarDialogo = false;
  let textoVisivel = $state("");
  let enter = $state("");

  function atualizarFramePlayer(andou: boolean, agora: number) {
    if (!andou) {
      if (playerFrame !== 0) playerFrame = 0;
      return;
    }
    if (agora - ultimoPassoPlayer >= 180) {
      playerFrame = (playerFrame + 1) % 4;
      ultimoPassoPlayer = agora;
    }
  }

  function atualizarFrameFunc(andou: boolean, agora: number) {
    if (!andou) {
      if (funcFrame !== 0) funcFrame = 0;
      return;
    }
    if (agora - ultimoPassoFunc >= 200) {
      funcFrame = (funcFrame + 1) % 4;
      ultimoPassoFunc = agora;
    }
  }

  function limitarNaCena(
    entidade: { positionX: number; positionY: number },
    hitbox?: HTMLDivElement,
  ) {
    if (!cenario) return;
    const maxX = Math.max(0, cenario.clientWidth - SPRITE_W + MARGEM_LATERAL);
    const minX = -MARGEM_LATERAL;

    const maxY = Math.max(0, cenario.clientHeight - SPRITE_H);
    const offsetTopo = hitbox ? Math.max(0, hitbox.offsetTop) : 0;
    const minY = Math.max(0, PAREDE_ALTURA - offsetTopo);

    if (entidade.positionX < minX) entidade.positionX = minX;
    if (entidade.positionX > maxX) entidade.positionX = maxX;
    if (entidade.positionY < minY) entidade.positionY = minY;
    if (entidade.positionY > maxY) entidade.positionY = maxY;
  }

  function encararUmAoOutro() {
    const dx = funcionario.positionX - player.positionX;
    const dy = funcionario.positionY - player.positionY;

    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) {
        playerDir = 2;
        funcDir = 1;
      } else {
        playerDir = 1;
        funcDir = 2;
      }
    } else {
      if (dy > 0) {
        playerDir = 0;
        funcDir = 3;
      } else {
        playerDir = 3;
        funcDir = 0;
      }
    }

    direcaoX = 0;
    direcaoY = 0;
    atualizarFrameFunc(false, performance.now());
    atualizarFramePlayer(false, performance.now());
  }

  // movimentacao
  function moverPlayer(): void {
    if (!playerDiv || !funcionarioDiv || !cenario) {
      animationFramePlayer = requestAnimationFrame(moverPlayer);
      return;
    }

    const agora = performance.now();
    const colisaoPersonagens = colisaoPersonagem(playerHitbox, funcionarioHitbox);

    if (colisaoPersonagens !== "" && !dialogoIniciado) {
      if (Input.buttonE) {
        dialogoIniciado = true;
        ativarDialogo = true;
        void ativarMusica(DialogBattle, true);
        encararUmAoOutro();
        iniciarDialogos();
      }
    }

    let bloquearDireita = false;
    let bloquearEsquerda = false;
    let bloquearCima = false;
    let bloquearBaixo = false;

    if (ativarDialogo || estado.dicas) {
      bloquearDireita = true;
      bloquearEsquerda = true;
      bloquearCima = true;
      bloquearBaixo = true;
    }

    buttonEventE =
      (colisaoPersonagens !== "" && !dialogoIniciado) ||
      (interacoes.bebedouro && estado.curaLiberada) ||
      (interacoes.cafeteira && estado.curaLiberada) ||
      (interacoes.papel_dicas && !estado.dicas);

    const colidiuCenario = colisaoCenario(cenario, playerHitbox);

    for (let i = 0; i < colisaoObj.length; i++) {
      const colidiu = colisaoObjetos(colisaoObj[i], playerHitbox);

      if (i === 6) {
        const encostouBebedouro = colidiu !== "";

        if (alvoInteracao === "bebedouro" && !encostouBebedouro) {
          alvoInteracao = null;
        } else if (
          alvoInteracao === null &&
          encostouBebedouro &&
          estado.curaLiberada
        ) {
          alvoInteracao = "bebedouro";
        }

        interacoes.bebedouro =
          alvoInteracao === "bebedouro" && estado.curaLiberada;

        if (bebedouro) {
          if (interacoes.bebedouro) {
            bebedouro.style.filter = "brightness(1.2)";
          } else if (encostouBebedouro && !estado.curaLiberada) {
            bebedouro.style.filter = "brightness(0.6)";
          } else {
            bebedouro.style.filter = "brightness(1)";
          }
        }
      }

      if (i === 11) {
        const encostouCafeteira = colidiu !== "";

        if (alvoInteracao === "cafeteira" && !encostouCafeteira) {
          alvoInteracao = null;
        } else if (
          alvoInteracao === null &&
          encostouCafeteira &&
          estado.curaLiberada &&
          !interagir
        ) {
          alvoInteracao = "cafeteira";
        }

        interacoes.cafeteira =
          alvoInteracao === "cafeteira" && estado.curaLiberada && !interagir;

        if (cafeteira) {
          if (interacoes.cafeteira) {
            cafeteira.style.filter = "brightness(1.2)";
          } else if (encostouCafeteira && !estado.curaLiberada) {
            cafeteira.style.filter = "brightness(0.6)";
          } else {
            cafeteira.style.filter = "brightness(1)";
          }
        }
      }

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

    let andou = false;

    if (Input.direita && !bloquearDireita) {
      player.positionX += player.velocidade;
      if (playerDir !== 2) playerDir = 2;
      andou = true;
    }

    if (Input.esquerda && !bloquearEsquerda) {
      player.positionX -= player.velocidade;
      if (playerDir !== 1) playerDir = 1;
      andou = true;
    }

    if (Input.cima && !bloquearCima) {
      player.positionY -= player.velocidade;
      if (playerDir !== 3) playerDir = 3;
      andou = true;
    }

    if (Input.baixo && !bloquearBaixo) {
      player.positionY += player.velocidade;
      if (playerDir !== 0) playerDir = 0;
      andou = true;
    }

    limitarNaCena(player, playerHitbox);
    atualizarFramePlayer(andou, agora);

    const zIndexPlayer = (
      Math.floor((player.positionY + SPRITE_H) / 8) * 8 +
      100
    ).toString();
    if (playerDiv.style.zIndex !== zIndexPlayer) {
      playerDiv.style.zIndex = zIndexPlayer;
    }

    console.log(zIndexPlayer)

    playerDiv.style.left = Math.round(player.positionX) + "px";
    playerDiv.style.top = Math.round(player.positionY) + "px";

    animationFramePlayer = requestAnimationFrame(moverPlayer);
  }

  // Funcionario (Frank)
  let direcaoX = 0;
  let direcaoY = 0;
  let proximaDirecao = 0;
  let bloqueioTrocaDirecaoAte = 0;

  type DirecaoMovimento = {
    dx: number;
    dy: number;
    dirSprite: DirecaoSprite;
  };

  const DIRECOES_POSSIVEIS: DirecaoMovimento[] = [
    { dx: 0, dy: 1, dirSprite: 0 },
    { dx: -1, dy: 0, dirSprite: 1 },
    { dx: 1, dy: 0, dirSprite: 2 },
    { dx: 0, dy: -1, dirSprite: 3 },
  ];

  function aplicarDirecao(
    opcao: DirecaoMovimento | null,
    agora: number,
    duracaoMs = 1200,
  ) {
    if (!opcao) {
      direcaoX = 0;
      direcaoY = 0;
    } else {
      direcaoX = opcao.dx;
      direcaoY = opcao.dy;
      if (funcDir !== opcao.dirSprite) {
        funcDir = opcao.dirSprite;
      }
    }
    proximaDirecao = agora + duracaoMs;
  }

  function escolherNovaDirecao(
    agora: number,
    bloqueios: {
      direita: boolean;
      esquerda: boolean;
      cima: boolean;
      baixo: boolean;
    },
    evitarAtual = false,
  ) {
    const livres = DIRECOES_POSSIVEIS.filter((op) => {
      if (op.dx > 0 && bloqueios.direita) return false;
      if (op.dx < 0 && bloqueios.esquerda) return false;
      if (op.dy < 0 && bloqueios.cima) return false;
      if (op.dy > 0 && bloqueios.baixo) return false;

      if (evitarAtual && op.dx === direcaoX && op.dy === direcaoY) {
        return false;
      }
      return true;
    });

    if (livres.length > 0) {
      const escolhida = livres[Math.floor(Math.random() * livres.length)];
      aplicarDirecao(escolhida, agora, 900 + Math.floor(Math.random() * 700));
      return;
    }

    aplicarDirecao(null, agora, 400);
  }

  function moverFuncionarios(): void {
    if (!playerDiv || !funcionarioDiv || !cenario) {
      animationFrameFuncionario = requestAnimationFrame(moverFuncionarios);
      return;
    }

    const agora = performance.now();

    if (ativarDialogo) {
      atualizarFrameFunc(false, agora);
      animationFrameFuncionario = requestAnimationFrame(moverFuncionarios);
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
      proximaDirecao === 0 ||
      (agora >= proximaDirecao && agora >= bloqueioTrocaDirecaoAte)
    ) {
      escolherNovaDirecao(agora, bloqueios, false);
    }

    let andouFunc = false;
    let bateu = false;

    if (direcaoX > 0) {
      if (!bloquearDireita) {
        funcionario.positionX += direcaoX * funcionario.velocidade;
        if (funcDir !== 2) funcDir = 2;
        andouFunc = true;
      } else {
        funcionario.positionX -= 2;
        bateu = true;
      }
    } else if (direcaoX < 0) {
      if (!bloquearEsquerda) {
        funcionario.positionX += direcaoX * funcionario.velocidade;
        if (funcDir !== 1) funcDir = 1;
        andouFunc = true;
      } else {
        funcionario.positionX += 2;
        bateu = true;
      }
    }

    if (direcaoY < 0) {
      if (!bloquearCima) {
        funcionario.positionY += direcaoY * funcionario.velocidade;
        if (funcDir !== 3) funcDir = 3;
        andouFunc = true;
      } else {
        funcionario.positionY += 2;
        bateu = true;
      }
    } else if (direcaoY > 0) {
      if (!bloquearBaixo) {
        funcionario.positionY += direcaoY * funcionario.velocidade;
        if (funcDir !== 0) funcDir = 0;
        andouFunc = true;
      } else {
        funcionario.positionY -= 2;
        bateu = true;
      }
    }

    if (bateu && agora >= bloqueioTrocaDirecaoAte) {
      bloqueioTrocaDirecaoAte = agora + 220;
      escolherNovaDirecao(agora, bloqueios, true);
    }

    limitarNaCena(funcionario, funcionarioHitbox);
    atualizarFrameFunc(andouFunc, agora);

    const zIndexFunc = (
      Math.floor((funcionario.positionY + SPRITE_H) / 8) * 8 +
      100
    ).toString();
    if (funcionarioDiv.style.zIndex !== zIndexFunc) {
      funcionarioDiv.style.zIndex = zIndexFunc;
    }

    funcionarioDiv.style.left = Math.round(funcionario.positionX) + "px";
    funcionarioDiv.style.top = Math.round(funcionario.positionY) + "px";

    animationFrameFuncionario = requestAnimationFrame(moverFuncionarios);
  }

  // dialogo
  async function iniciarDialogos() {
    for (let i = 0; i < dialogos.length; i++) {
      textoVisivel = "";
      personagem = dialogos[i].personagem;

      iniciarSomDialogo();

      for (let j = 0; j < dialogos[i].texto.length; j++) {
        textoVisivel += dialogos[i].texto[j];
        await intervalo(50);
      }

      await intervalo(100);
      pausarSomDialogo();

      await intervalo(500);
      enter = "ENTER";

      continuarDialogo = false;

      while (!continuarDialogo) {
        await intervalo(20);
      }

      enter = "";
    }

    ativarDialogo = false;
    dialogoIniciado = false;
    await intervalo(300);
    await goto("luta_2");
  }

  let removerListeners: (() => void) | undefined;

  onMount(() => {
    void ativarMusica(Office1, true, 0.3);

    limitarNaCena(player, playerHitbox);
    limitarNaCena(funcionario, funcionarioHitbox);

    if (playerDiv) {
      playerDiv.style.left = Math.round(player.positionX) + "px";
      playerDiv.style.top = Math.round(player.positionY) + "px";
    }
    if (funcionarioDiv) {
      funcionarioDiv.style.left = Math.round(funcionario.positionX) + "px";
      funcionarioDiv.style.top = Math.round(funcionario.positionY) + "px";
    }

    async function pressionarEnter(e: KeyboardEvent) {
      if (e.key === "Enter" && enter === "ENTER") {
        await intervalo(700);
        continuarDialogo = true;
      }
    }

    window.addEventListener("keydown", pressionarEnter);
    window.addEventListener("keydown", Input.pressionar);
    window.addEventListener("keyup", Input.soltar);

    animationFramePlayer = requestAnimationFrame(moverPlayer);
    animationFrameFuncionario = requestAnimationFrame(moverFuncionarios);

    removerListeners = () => {
      window.removeEventListener("keydown", pressionarEnter);
      window.removeEventListener("keydown", Input.pressionar);
      window.removeEventListener("keyup", Input.soltar);

      cancelAnimationFrame(animationFramePlayer);
      cancelAnimationFrame(animationFrameFuncionario);
    };
  });

  onDestroy(() => {
    pararMusica();
    removerListeners?.();
  });
</script>

{#if estado.dicas}
  <div class="dicas"><img id="dica-img" src={ImgDicas} alt="Dicas" /></div>
{/if}

<LifeBar />

{#if ativarDialogo}
  <SkipDialog rota="/luta_2" />
  <div class="background-dialog">
    <div class="dialog-box">
      <p id="dialog-text">
        <strong id="personagem-name">{personagem}:</strong>
        {textoVisivel}
      </p>
      <p id="enter-btn"><strong>{enter}</strong></p>
    </div>
  </div>
{/if}

{#if buttonEventE && !ativarDialogo}
  <ButtonE />
{/if}

<div class="scene" bind:this={cenario}>
  <div
    class="player sprite-personagem"
    bind:this={playerDiv}
    style:background-image={`url("${NolanSpriteImg}")`}
    style:background-position={`${-playerFrame * 72}px ${-playerDir * 96}px`}
  >
    <div
      class="hitbox"
      class:baixo={playerDir === 0}
      class:esquerda={playerDir === 1}
      class:direita={playerDir === 2}
      class:cima={playerDir === 3}
      bind:this={playerHitbox}
    ></div>
  </div>

  <div
    class="funcionarios sprite-personagem"
    bind:this={funcionarioDiv}
    style:background-image={`url("${FrankSpriteImg}")`}
    style:background-position={`${-funcFrame * 72}px ${-funcDir * 96}px`}
  >
    <div
      class="hitbox"
      class:baixo={funcDir === 0}
      class:esquerda={funcDir === 1}
      class:direita={funcDir === 2}
      class:cima={funcDir === 3}
      bind:this={funcionarioHitbox}
    ></div>
  </div>

  <div class="parede">
    <div class="colisao" bind:this={colisaoObj[0]}></div>
  </div>

  <div id="mesa1"><div class="colisao" bind:this={colisaoObj[1]}></div></div>
  <div id="cadeira1"><div class="colisao" bind:this={colisaoObj[2]}></div></div>
  <div id="mesa2"><div class="colisao" bind:this={colisaoObj[3]}></div></div>
  <div id="mesa3"><div class="colisao" bind:this={colisaoObj[4]}></div></div>
  <div id="mesa4"><div class="colisao" bind:this={colisaoObj[5]}></div></div>
  <div id="bebedouro" bind:this={bebedouro}>
    <div class="colisao" bind:this={colisaoObj[6]}></div>
  </div>
  <div id="planta1"><div class="colisao" bind:this={colisaoObj[7]}></div></div>
  <div id="impressora1">
    <div class="colisao" bind:this={colisaoObj[8]}></div>
  </div>
  <div id="impressora2">
    <div class="colisao" bind:this={colisaoObj[9]}></div>
  </div>
  <div id="cadeira2">
    <div class="colisao" bind:this={colisaoObj[10]}></div>
  </div>
  <div id="cafeteira" bind:this={cafeteira}>
    <div class="colisao" bind:this={colisaoObj[11]}></div>
  </div>
  <div id="lixeira"><div class="colisao" bind:this={colisaoObj[12]}></div></div>
  <div id="lixeira-verde">
    <div class="colisao" bind:this={colisaoObj[13]}></div>
  </div>
</div>