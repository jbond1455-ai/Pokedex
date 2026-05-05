let offset = 0;
let favoritos = JSON.parse(localStorage.getItem('favoritos')) || [];
let mostrandoFavoritos = false;

const lista = document.getElementById('lista');
const mensagem = document.getElementById('mensagem');
const modal = document.getElementById('modal');
const detalhesModal = document.getElementById('detalhes');
const buscaInput = document.getElementById('busca');

// Cores dos tipos
const coresTipos = {
  fire: "#f08030", water: "#6890f0", grass: "#78c850", electric: "#f8d030",
  bug: "#a8b820", normal: "#a8a878", poison: "#a040a0", ground: "#e0c068",
  fairy: "#ee99ac", fighting: "#c03028", psychic: "#f85888", rock: "#b8a038",
  ghost: "#705898", ice: "#98d8d8", dragon: "#7038f8", dark: "#705848", steel: "#b8b8d0"
};

async function carregarPokemons() {
    mostrarMensagem("Carregando... 🐾");
    lista.innerHTML = "";

    try {
        const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=20&offset=${offset}`);
        const dados = await resposta.json();

        for (let p of dados.results) {
            const res = await fetch(p.url);
            const pokemon = await res.json();
            lista.appendChild(criarCard(pokemon));
        }
        mensagem.textContent = "";
    } catch (e) {
        mostrarMensagem("Erro ao carregar 😢");
    }
}

function criarCard(pokemon) {
    const card = document.createElement('div');
    card.className = 'card';

    const tiposHTML = pokemon.types.map(t => {
        const cor = coresTipos[t.type.name] || "#777";
        return `<span class="tipo" style="background-color: ${cor} !important;">${t.type.name}</span>`;
    }).join('');

    const isFavorito = favoritos.some(f => f.id === pokemon.id);

    card.innerHTML = `
        <img src="${pokemon.sprites.front_default}" alt="${pokemon.name}">
        <h3>${pokemon.name}</h3>
        <p>#${pokemon.id.toString().padStart(3, '0')}</p>
        <div class="tipos">${tiposHTML}</div>
        <button class="btn-favorito-card">${isFavorito ? '❤️' : '☆'}</button>
    `;

    card.addEventListener('click', (e) => {
        if (!e.target.classList.contains('btn-favorito-card')) {
            mostrarDetalhes(pokemon);
        }
    });

    card.querySelector('.btn-favorito-card').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorito(pokemon.id, pokemon.name, card);
    });

    return card;
}

function mostrarDetalhes(pokemon) {
    const tiposHTML = pokemon.types.map(t => {
        const cor = coresTipos[t.type.name] || "#777";
        return `<span class="tipo" style="background-color: ${cor} !important;">${t.type.name}</span>`;
    }).join('');

    const isFavorito = favoritos.some(f => f.id === pokemon.id);

    detalhesModal.innerHTML = `
        <span id="fechar-modal" class="fechar" style="float: right; font-size: 30px; cursor: pointer;">×</span>
        <img src="${pokemon.sprites.front_default}" width="200" style="display: block; margin: 15px auto;">
        <h2 style="text-transform: capitalize;">${pokemon.name} (#${pokemon.id.toString().padStart(3, '0')})</h2>
        <p><strong>Altura:</strong> ${pokemon.height / 10} m</p>
        <p><strong>Peso:</strong> ${pokemon.weight / 10} kg</p>
        <p><strong>Tipos:</strong></p>
        <div class="tipos" style="text-align: center; margin: 15px 0;">${tiposHTML}</div>
        <button id="btn-favoritar-modal" style="padding: 12px 24px; font-size: 16px;">
            ${isFavorito ? '❤️ Desfavoritar' : '⭐ Favoritar'}
        </button>
    `;

    document.getElementById('fechar-modal').onclick = () => modal.style.display = "none";
    document.getElementById('btn-favoritar-modal').onclick = () => toggleFavorito(pokemon.id, pokemon.name);
    modal.style.display = "flex";
}

function toggleFavorito(id, nome, cardAtual = null) {
    const index = favoritos.findIndex(f => f.id === id);
    if (index === -1) {
        favoritos.push({id, nome});
    } else {
        favoritos.splice(index, 1);
    }
    localStorage.setItem('favoritos', JSON.stringify(favoritos));

    if (cardAtual) {
        fetch(`https://pokeapi.co/api/v2/pokemon/${id}`)
            .then(res => res.json())
            .then(pokemon => {
                const novoCard = criarCard(pokemon);
                cardAtual.replaceWith(novoCard);
            });
    }
}

// Navegação
document.getElementById('btn-proxima').onclick = () => {
    if (mostrandoFavoritos) return;
    offset += 20;
    carregarPokemons();
};

document.getElementById('btn-anterior').onclick = () => {
    if (mostrandoFavoritos) return;
    if (offset >= 20) offset -= 20;
    carregarPokemons();
};

document.getElementById('btn-favoritos').onclick = () => {
    mostrandoFavoritos = !mostrandoFavoritos;
    const btn = document.getElementById('btn-favoritos');
    btn.textContent = mostrandoFavoritos ? "Ver todos" : "⭐ Ver só favoritos";

    if (mostrandoFavoritos) mostrarFavoritos();
    else {
        offset = 0;
        carregarPokemons();
    }
};

function mostrarFavoritos() {
    lista.innerHTML = "";
    if (favoritos.length === 0) {
        mostrarMensagem("Você ainda não tem favoritos ❤️");
        return;
    }
    favoritos.forEach(async (fav) => {
        try {
            const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${fav.id}`);
            const pokemon = await res.json();
            lista.appendChild(criarCard(pokemon));
        } catch(e) {}
    });
}

// Busca
buscaInput.addEventListener('keypress', async (e) => {
    if (e.key === "Enter") {
        const nome = buscaInput.value.toLowerCase().trim();
        if (!nome) return;
        mostrarMensagem("Buscando...");
        lista.innerHTML = "";
        try {
            const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${nome}`);
            const pokemon = await res.json();
            lista.appendChild(criarCard(pokemon));
            mensagem.textContent = "";
        } catch {
            mostrarMensagem("❌ Pokémon não encontrado");
        }
    }
});

function mostrarMensagem(texto) {
    mensagem.textContent = texto;
}

// Iniciar
carregarPokemons();