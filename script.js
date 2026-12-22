// Seleção dos elementos do DOM utilizados pelo menu, carrossel e filtros.
const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
const slides = document.querySelectorAll('.carrossel .slide');
const botoesFiltro = document.querySelectorAll("#cardapio .filtros button");
const pratos = document.querySelectorAll("#cardapio article[data-filter]"); //Seleciona todos os artigos que possuem o atributo data-filter, que são os pratos do cardápio.
// Referências aos elementos do carrinho de compras.
const abrirCarrinho = document.querySelector('#carrinho');
const fecharCarrinho = document.querySelector('#fechar-carrinho');
const carrinhoLateral = document.querySelector('#carrinho-lateral');
const adicionarProduto = document.querySelectorAll('.adicionar-produto');
const carrinho = JSON.parse(localStorage.getItem('carrinho')) || []; 
/*Recupera os produtos armazenados no localStorage e converte o JSON em um Array.
  Caso não existam dados, inicia um array vazio.
*/
const listaCarrinho = document.querySelector('#lista-carrinho');
const carrinhoVazio = document.querySelector('.carrinho-vazio');
const valorTotal = document.querySelector('#valor-total');
const contadorCarrinho = document.querySelector('.contador-carrinho');
const toast = document.querySelector('#toast');
const toastMensagem = document.querySelector('#toast-mensagem');
const finalizarCompra = document.querySelector('#finalizar-compra');

finalizarCompra.addEventListener('click', () =>{
    if(carrinho.length > 0){
        window.location.href = "checkout.html";
    }
});
let toastTimer;
//Armazena o id do temporizador da notificação

//Função para abrir e fechar o menu em dispositivos móveis, e atualizar o atributo aria-expanded.
menu.addEventListener('click', () => {
    const aberto = nav.classList.toggle('open'); //Adiciona a classe open ao nav no HTML, e retorna true se a classe foi adicionada, ou false se foi removida com o toggle().
    menu.setAttribute('aria-expanded', aberto);
});

// Abre o painel, atualiza a acessibilidade e direciona o foco ao botão de fechar.
abrirCarrinho.addEventListener('click', () => {
    carrinhoLateral.classList.add('aberto');
    abrirCarrinho.setAttribute('aria-expanded', true);
    // Permite interações e navegação por teclado dentro do painel.
    carrinhoLateral.inert = false;
    fecharCarrinho.focus();
});

// Fecha o painel, bloqueia interações internas e devolve o foco ao botão de abertura.
fecharCarrinho.addEventListener('click', () => {
    carrinhoLateral.classList.remove('aberto');
    carrinhoLateral.inert = true;
    abrirCarrinho.setAttribute('aria-expanded', false);
    abrirCarrinho.focus();
});

// Fecha o carrinho com Escape somente quando estiver aberto.
document.addEventListener('keydown', (event) => {
    if (carrinhoLateral.classList.contains('aberto') && event.key === 'Escape') {
        carrinhoLateral.classList.remove('aberto');
        // click(): aciona o evento de fechamento já definido no botão.
        fecharCarrinho.click();
    }
})

// forEach(): percorre os botões e registra um evento de clique para cada produto.
adicionarProduto.forEach(botao => {
    botao.addEventListener('click', () => {
        const prato = botao.closest('article[data-id]');
        // closest(): busca o próprio elemento ou o ancestral mais próximo que corresponda ao seletor.
        const id = prato.dataset.id;
        const nome = prato.dataset.nome;
        // dataset: acessa os atributos data-* do article. Os valores são strings.
        const preco = Number(prato.dataset.preco);
        // Number(): converte o preço para número, permitindo cálculos.
        const existente = carrinho.find(item => item.id === id);
        // find(): retorna o primeiro produto com o mesmo ID ou undefined se não encontrar.
        // Se o produto já estiver no array, incrementa sua quantidade.
        if (existente) {
            existente.quantidade++;
        } else {
            // push(): adiciona um novo objeto ao final do array, com quantidade inicial 1.
            carrinho.push({ id, nome, preco, quantidade: 1 });
        }
        renderizarCarrinho();
        mostrarToast(nome);
    })
})

// Reconstrói a interface do carrinho a partir dos dados atuais do array.
function renderizarCarrinho() {
    // Limpa os elementos anteriores para evitar duplicação na renderização.
    listaCarrinho.innerHTML = '';
    carrinhoVazio.hidden = carrinho.length > 0;
    // hidden: oculta a mensagem de carrinho vazio quando existe algum produto.
    // Percorre os produtos e cria um elemento de lista para cada item.
    carrinho.forEach(item => {
        const li = document.createElement('li');
        li.classList.add('item-carrinho');

        // Cria os contêineres para organizar cabeçalho, rodapé e controles de quantidade.
        const cabecalhoItem = document.createElement('div');
        cabecalhoItem.classList.add('cabecalho-item');

        const rodapeItem = document.createElement('div');
        rodapeItem.classList.add('rodape-item');

        const controlesQuantidade = document.createElement('div');
        controlesQuantidade.classList.add('controles-quantidade');

        // textContent: define o conteúdo textual sem interpretá-lo como HTML.
        const nome = document.createElement('h3');
        nome.textContent = item.nome;
        const preco = document.createElement('span');
        // toLocaleString(): formata o preço como moeda brasileira (BRL).
        preco.textContent = item.preco.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        })

        const quantidade = document.createElement('span');
        quantidade.textContent = item.quantidade;

        // Calcula o subtotal multiplicando o preço unitário pela quantidade.
        const subtotal = item.preco * item.quantidade;
        const subtotalElement = document.createElement('strong');
        subtotalElement.textContent = `Subtotal: ${subtotal.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        })}`;

        // Cria os botões de incremento, decremento e remoção do produto.
        const aumentar = document.createElement('button');
        const diminuir = document.createElement('button');
        const remover = document.createElement('button');
        aumentar.textContent = '+';
        aumentar.classList.add('aumentar');
        diminuir.textContent = '-';
        diminuir.classList.add('diminuir');
        // innerHTML: insere o código SVG do ícone de lixeira no botão.
        remover.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 6h18"/>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>
        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
        <line x1="10" x2="10" y1="11" y2="17"/>
        <line x1="14" x2="14" y1="11" y2="17"/>
        </svg>`;
        // Define um nome acessível que identifica qual produto será removido.
        remover.setAttribute('aria-label', `Remover ${item.nome}`);
        remover.classList.add('remover');

        // Incrementa a quantidade e atualiza a interface.
        aumentar.addEventListener('click', () => {
            item.quantidade++;
            renderizarCarrinho();
        })

        // Decrementa a quantidade; se for igual a 1, aciona a remoção do produto.
        diminuir.addEventListener('click', () => {
            if (item.quantidade > 1) {
                item.quantidade--;
                renderizarCarrinho();
            } else {
                remover.click();
            }
        })

        // Remove o produto do array e atualiza a interface.
        remover.addEventListener('click', () => {
            // findIndex(): retorna o índice do produto correspondente ou -1 se não encontrar.
            const indice = carrinho.findIndex(produto => produto.id === item.id);
            if (indice !== -1) {
                // splice(): remove um elemento do array a partir do índice encontrado.
                carrinho.splice(indice, 1);
                renderizarCarrinho();
            }
        })

        // appendChild(): insere um elemento filho no DOM, montando a estrutura do item.
        cabecalhoItem.appendChild(nome);
        cabecalhoItem.appendChild(remover);

        controlesQuantidade.appendChild(diminuir);
        controlesQuantidade.appendChild(quantidade);
        controlesQuantidade.appendChild(aumentar);

        rodapeItem.appendChild(controlesQuantidade);
        rodapeItem.appendChild(subtotalElement);

        li.appendChild(cabecalhoItem);
        li.appendChild(preco);
        li.appendChild(rodapeItem);

        // Insere o item completo na lista visível do carrinho.
        listaCarrinho.appendChild(li);
    })

    // reduce(): acumula os subtotais de todos os produtos, começando em zero.
    const total = carrinho.reduce((acumulador, item) => {
        return acumulador + (item.preco * item.quantidade);
    }, 0)

    // Exibe o valor total formatado em reais.
    valorTotal.textContent = total.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    })

    // Soma as quantidades de todos os produtos, e não apenas os produtos distintos.
    const quantidadeTotal = carrinho.reduce((acumulador, item) => {
        return acumulador + item.quantidade;
    }, 0)
    // Atualiza o contador de unidades no cabeçalho.
    contadorCarrinho.textContent = quantidadeTotal;

    //Converte o array em uma string JSON e armazena seus dados no localStorage do navegador.
    localStorage.setItem('carrinho', JSON.stringify(carrinho));

    //Desabilita a finalização da compra quando o carrinho está vazio.
    finalizarCompra.disabled = carrinho.length === 0;
}

//Renderizar os produtos recuperados ao carregar a página.
renderizarCarrinho();

//Verifica se existem slides, e se sim, inicia o carrossel.
if (slides.length) {
    let indice;
    let timer;

    mostrar(0);
    iniciar();

    // Atualiza o slide ativo sempre que a função é chamada.
    function mostrar(n) {
        indice = (n + slides.length) % slides.length; //Permite a navegação circular, ou seja, se o índice for menor que 0, ele volta para o último slide, e se for maior que o último índice, ele volta para o primeiro slide.
        slides.forEach((slide, i) => {
            const ativo = i === indice; //Verifica se o índice do slide corresponde ao índice atual.
            slide.classList.toggle('ativo', ativo);
            slide.inert = !ativo; //slide.inert torna o slide inativo para interações do usuário.

            const video = slide.querySelector('video');
            if (video) {
                // Reproduz o vídeo ativo e pausa os demais; catch evita rejeição não tratada.
                if (ativo) video.play().catch(() => { });
                else video.pause();
            }
        });

        document.querySelector('#contador').textContent = `${indice + 1} / ${slides.length}`;
    }

    // Reinicia a troca automática de slides a cada 8 segundos.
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

        // Remove a seleção anterior de todos os botões antes de destacar o botão clicado.
        botoesFiltro.forEach(item => {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", "false");
        });

        // Destaca o filtro escolhido e informa seu estado às tecnologias assistivas.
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

//Exibe uma notificação de confirmação com o nome do produto
function mostrarToast(nome){
    toastMensagem.textContent = `${nome} adicionado no carrinho!`;
    toast.classList.add("visivel");

    //Cancela o temporizador anterior em cliques consecutivos
    clearTimeout(toastTimer);

    //Oculta a notificação automaticamente após 3 segundos
    toastTimer = setTimeout(()=>{
        toast.classList.remove("visivel");
    }, 3000);
}