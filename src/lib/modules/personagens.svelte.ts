export class Personagens {
  vida: number = $state(100);
  velocidade: number = 3;
  positionX: number = 0;
  positionY: number = 0;

  ataques: { name: string; dano: number; desc: string }[] = [];

  public aumentarVida(ganho: number) {
    if (this.vida + ganho <= 100) {
      this.vida += ganho;
    } else {
      this.vida = 100;
    }
  }
}

export class Player extends Personagens {
  vida: number = $state(100);
  positionX: number = 180;
  positionY: number = 160;

  ataques: { name: string; dano: number; desc: string }[] = [
    {
      name: "TAPA",
      dano: 0.26,
      desc: "Nolan perde a paciência e dá um tapa para abrir caminho!",
    },
    {
      name: "CANETADA",
      dano: 0.22,
      desc: "Nolan pega uma caneta da mesa e desfere uma canetada certeira. Documentação assinada na força!",
    },
    {
      name: "SOCO",
      dano: 0.30,
      desc: "Nolan parte para cima com um soco, deixando claro que não vai ficar mais um minuto!",
    },
    {
      name: "CHUTE",
      dano: 0.25,
      desc: "Nolan tenta passar com um chute rápido. A saída está logo ali!",
    },
  ];
}

export class Funcionario extends Personagens {
  vida: number = $state(100);
  velocidade: number = 2;
  positionX: number = 100;
  positionY: number = 120;

  ataques: { name: string; dano: number; desc: string }[] = [];
}

export const player = new Player();

export const oliver = new Funcionario();
oliver.velocidade = 1.4;
oliver.positionX = 100;
oliver.positionY = 120;
oliver.ataques = [
  {
    name: "CADEIRA GIRATÓRIA",
    dano: 0.23,
    desc: "Oliver gira a cadeira e bloqueia o caminho de Nolan. Uma barreira inesperada!",
  },
  {
    name: "PAPELADA INFINITA",
    dano: 0.28,
    desc: "Oliver arremessa uma pilha de documentos na direção de Nolan. Burocracia dolorosa!",
  },
  {
    name: "SÓ MAIS CINCO MINUTOS",
    dano: 0.25,
    desc: "Oliver implora para Nolan ficar mais um pouco. A culpa pesa mais que qualquer golpe!",
  },
];

export const frank = new Funcionario();
frank.velocidade = 1.2;
frank.positionX = 100;
frank.positionY = 120;
frank.ataques = [
  {
    name: "NOVAS RESPONSABILIDADES",
    dano: 0.22,
    desc: "Frank joga projetos extras no colo de Nolan disfarçados de 'oportunidade de crescimento'!",
  },
  {
    name: "MERCADO LÁ FORA",
    dano: 0.28,
    desc: "Frank avisa que o mercado está difícil e que vai levar meses para achar algo melhor. Puro medo e estabilidade!",
  },
  {
    name: "VESTIR A CAMISA",
    dano: 0.25,
    desc: "Frank cobra lealdade e diz que a empresa precisa dele. O peso da culpa corporativa atinge em cheio!",
  },
  {
    name: "PENSE BEM NISSO",
    dano: 0.22,
    desc: "Frank faz aquele silêncio pesado e questiona se Nolan sabe mesmo o que está fazendo. Golpe psicológico crítico!",
  },
];

export const charles = new Funcionario();
charles.velocidade = 1.6;
charles.positionX = 400;
charles.positionY = 220;
charles.ataques = [
  {
    name: "SEIS ANOS JOGADOS FORA",
    dano: 0.27,
    desc: "Charles joga na cara os seis anos de trabalho e estabilidade para abalar a convicção de Nolan!",
  },
  {
    name: "INVESTIMENTO DA EMPRESA",
    dano: 0.28,
    desc: "Charles cobra tudo o que a empresa investiu em Nolan, ignorando completamente o tempo com a família!",
  },
  {
    name: "SAÍDA NÃO AUTORIZADA",
    dano: 0.29,
    desc: "Com postura de dono absoluto, Charles nega o pedido de demissão e impõe sua autoridade na marra!",
  },
  {
    name: "VOCÊ VAI SE ARREPENDER",
    dano: 0.26,
    desc: "Charles solta uma ameaça fria e cortante sobre o futuro fora da empresa. Golpe pesado de chefão!",
  },
];