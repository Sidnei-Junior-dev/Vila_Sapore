const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
const slides = document.querySelectorAll('.carrossel .slide');
const botoesFiltro = document.querySelectorAll("#cardapio .filtros button");
const pratos = document.querySelectorAll("#cardapio article[data-filter]");

//Função para abrir e fechar o menu em dispositivos móveis, e atualizar o atributo aria-expanded.
menu.addEventListener('click', () => {
    const aberto = nav.classList.toggle('open'); //Adiciona a classe open ao nav no HTML, e retorna true se a classe foi adicionada, ou false se foi removida com o toggle().
    menu.setAttribute('aria-expanded', aberto);
});

//a.href                location.href      Resultado
//index.html#inicio -> index.hmtl#inicio-> true
//index.html#cardapio -> index.html#cardapio -> false
nav.querySelectorAll('a').forEach(a => {
    if (a.href === location.href)
        a.setAttribute('aria-current', 'page'); // aria-current="page" indica que o link é para a página atual, usado para leitores de tela.
});

//Verifica se existem slides, e se sim, inicia o carrossel.
if (slides.length) {
    let indice = 0;
    let timer;

    mostrar(0);
    iniciar();

    function mostrar(n) {
        indice = (n + slides.length) % slides.length; //Permite a navegação circular, ou seja, se o índice for menor que 0, ele volta para o último slide, e se for maior que o último índice, ele volta para o primeiro slide.
        slides.forEach((slide, i) => {
            const ativo = i === indice; //Verifica se o índice do slide corresponde ao índice atual.
            slide.classList.toggle('ativo', ativo);
            slide.inert = !ativo; //slide.inert torna o slide inativo para interações do usuário.

            const video = slide.querySelector('video');
            if (video) {
                if (ativo) video.play().catch(() => { });
                else video.pause();
            }
        });

        document.querySelector('#contador').textContent = `${indice + 1} / ${slides.length}`;
    }

    function iniciar() {
        clearInterval(timer); //Cancela o Intervalo anterior, se houver, para evitar múltiplos timers em execução.
        timer = setInterval(() => mostrar(indice + 1), 8000);
    }

    document.querySelector('#anterior').addEventListener('click', () => {
        mostrar(indice - 1); 
        iniciar();
    });

    document.querySelector('#posterior').addEventListener('click', () => { 
        mostrar(indice + 1); 
        iniciar(); 
    });
}

// Compara a categoria do prato com o botão selecionado.
botoesFiltro.forEach(botao => {
    botao.addEventListener("click", () => {
        //Variável armazena a categoria do botão clicado
        const categoria = botao.dataset.filter;

        //Remove a classe "active" do botão clicado e caso ele não tenha a classe, não faz nada.
        botoesFiltro.forEach(item => {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", "false");
        });

        botao.classList.add("active");
        botao.setAttribute("aria-pressed", "true");

        pratos.forEach(prato => {//Adiciona ou remove a classe "oculto" do CSS, com base na categoria.
            if (categoria === "todos" || prato.dataset.filter === categoria) {
                prato.classList.remove("oculto");
            } else {
                prato.classList.add("oculto");
            }
        });
    });
});