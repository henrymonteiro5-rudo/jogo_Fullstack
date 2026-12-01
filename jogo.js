let canvas = document.getElementById('canvas');
let ctx = canvas.getContext('2d');

let jogador = {
    x: 400,
    y: 250,
    vida: 100,
    velocidade: 2
};

let inimigos = [];
let tiros = [];

let pontos = 0;
let onda = 1;
let faltamInimigos = 4;
let estado = 'menu';

let mouse = { x: 0, y: 0, apertado: false };
let teclas = {};
let tempo = 0;
let recarga = 0;


function circulo(x, y, raio, cor) {
    ctx.beginPath();
    ctx.fillStyle = cor;
    ctx.arc(x, y, raio, 0, Math.PI * 2);
    ctx.fill();
}

function texto(conteudo, x, y, tamanho, cor) {
    ctx.fillStyle = cor;
    ctx.font = tamanho + 'px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(conteudo, x, y);
}

function distancia(a, b) {
    let dx = a.x - b.x;
    let dy = a.y - b.y;

    return Math.sqrt(dx * dx + dy * dy);
}


function criarInimigo() {
    let tipo = 'normal';

    if (onda >= 2 && Math.random() < 0.25) {
        tipo = 'tanque';
    }

    let inimigo = {
        x: Math.random() < 0.5 ? 0 : 800,
        y: Math.random() * 500,
        raio: 12,
        vida: 1,
        velocidade: 1,
        cor: '#ff4d6d'
    };

    if (tipo == 'tanque') {
        inimigo.raio = 20;
        inimigo.vida = 5;
        inimigo.velocidade = 0.6;
        inimigo.cor = '#ff9f1c';
    }

    inimigos.push(inimigo);
}

function movimentarJogador() {
    if (teclas['w']) jogador.y -= jogador.velocidade;
    if (teclas['s']) jogador.y += jogador.velocidade;
    if (teclas['a']) jogador.x -= jogador.velocidade;
    if (teclas['d']) jogador.x += jogador.velocidade;

    jogador.x = Math.max(14, Math.min(786, jogador.x));
    jogador.y = Math.max(14, Math.min(486, jogador.y));
}

function atirar() {
    if (mouse.apertado && recarga <= 0) {
        let angulo = Math.atan2(mouse.y - jogador.y, mouse.x - jogador.x);

        tiros.push({
            x: jogador.x,
            y: jogador.y,
            vx: Math.cos(angulo) * 2.5,
            vy: Math.sin(angulo) * 2.5
        });

        recarga = 20;
    }

    if (recarga > 0) recarga--;
}
function gerenciarOndas() {
    tempo++;

    if (faltamInimigos > 0 && tempo >= 60) {
        criarInimigo();
        faltamInimigos--;
        tempo = 0;
    }

    if (faltamInimigos == 0 && inimigos.length == 0) {
        onda++;
        faltamInimigos = 4 + (onda - 1) * 3;
        tempo = 0;
    }
}

function atualizar() {
    movimentarJogador();
    atirar();
    gerenciarOndas();

    for (let i = tiros.length - 1; i >= 0; i--) {
        tiros[i].x += tiros[i].vx;
        tiros[i].y += tiros[i].vy;

        if (tiros[i].x < 0 || tiros[i].x > 800 ||
            tiros[i].y < 0 || tiros[i].y > 500) {
            tiros.splice(i, 1);
        }
    }

    for (let i = inimigos.length - 1; i >= 0; i--) {
        let e = inimigos[i];

        let dx = jogador.x - e.x;
        let dy = jogador.y - e.y;
        let dist = Math.sqrt(dx * dx + dy * dy) + 0.001;

        e.x += dx / dist * e.velocidade;
        e.y += dy / dist * e.velocidade;

        if (distancia(e, jogador) < e.raio + 14) {
            jogador.vida -= 10;
            inimigos.splice(i, 1);
            continue;
        }
    }

       for (let i = tiros.length - 1; i >= 0; i--) {
        for (let j = inimigos.length - 1; j >= 0; j--) {
            if (distancia(tiros[i], inimigos[j]) < inimigos[j].raio + 4) {
                tiros.splice(i, 1);
                inimigos[j].vida--;

                if (inimigos[j].vida <= 0) {
                    inimigos.splice(j, 1);
                    pontos += 10;
                }

                break;
            }
        }
    }



    if (jogador.vida <= 0) {
        jogador.vida = 0;
        estado = 'fim';
    }
}

function desenhar() {
    ctx.clearRect(0, 0, 800, 500);

    if (estado == 'jogando') {
        circulo(jogador.x, jogador.y, 14, '#00e5ff');
    }

    for (let i = 0; i < inimigos.length; i++) {
        circulo(inimigos[i].x, inimigos[i].y,
            inimigos[i].raio, inimigos[i].cor);
    }

    for (let i = 0; i < tiros.length; i++) {
        circulo(tiros[i].x, tiros[i].y, 4, 'white');
    }

    if (estado == 'jogando') {
        texto('Vida: ' + jogador.vida, 60, 25, 18, 'white');
        texto('Pontos: ' + pontos, 730, 25, 18, 'white');
        texto('Onda: ' + onda, 400, 25, 18, 'white');
    }

    if (estado == 'menu') {
        texto('Última Faísca', 400, 200, 45, '#00e5ff');
        texto('Clique em Iniciar jogo', 400, 260, 20, 'white');
    }

    if (estado == 'fim') {
        texto('Fim de jogo!', 400, 200, 45, '#ff4d6d');
        texto('Pontuação: ' + pontos, 400, 250, 22, 'white');
    }
}

function iniciaJogo() {
    jogador.x = 400;
    jogador.y = 250;
    jogador.vida = 100;

    inimigos = [];
    tiros = [];

    pontos = 0;
    onda = 1;
    faltamInimigos = 4;
    tempo = 0;
    recarga = 0;

    estado = 'jogando';
}

document.addEventListener('keydown', function(evento) {
    teclas[evento.key.toLowerCase()] = true;
});

document.addEventListener('keyup', function(evento) {
    teclas[evento.key.toLowerCase()] = false;
});

canvas.addEventListener('mousemove', function(evento) {
    let rect = canvas.getBoundingClientRect();

    mouse.x = evento.clientX - rect.left;
    mouse.y = evento.clientY - rect.top;
});

canvas.addEventListener('mousedown', function() {
    mouse.apertado = true;
});

document.addEventListener('mouseup', function() {
    mouse.apertado = false;
});

function animacao() {
    if (estado == 'jogando') {
        atualizar();
    }

    desenhar();

    requestAnimationFrame(animacao);
}

animacao();
