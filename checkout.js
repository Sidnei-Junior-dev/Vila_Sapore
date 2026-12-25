const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
const produtos = document.querySelector('#produtos-checkout');
const totalCheckout = document.querySelector('#total-checkout');

function renderizarCheckout(){
    carrinho.forEach((produto) => {
        const li = document.createElement('li');
        const div = document.createElement('div');
        const nome = document.createElement('h3');
        nome.textContent = produto.nome;
        const quantidade = document.createElement('span');
        quantidade.textContent = `Quantidade: ${produto.quantidade}`;
        const preco = document.createElement('strong');
        const subtotal = produto.preco * produto.quantidade;
        preco.textContent = `Total: ${subtotal.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        })}`;
        

        li.appendChild(div);
        div.appendChild(nome);
        div.appendChild(quantidade);
        li.appendChild(preco);

        produtos.appendChild(li);
    })

    const total = carrinho.reduce((acumulador, produto) =>{
        return acumulador + (produto.preco * produto*quantidade);
    }, 0)

    totalCheckout.textContent = total.toLocaleString('pt-BR',{
        style: 'currency',
        currency: 'BRL'
    });
    
}

renderizarCheckout();

console.log(carrinho) //Testar pelo DevTools, pois o código depende do localStorage e do DOM do navegador.