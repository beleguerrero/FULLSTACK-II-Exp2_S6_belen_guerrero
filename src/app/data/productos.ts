
export interface ProductoData {
    id: number,
    name: string,
    description: string,
    price: number,
    discount_amount: number | null,
    slug: string,
    image: string,
    category: string,
    stock: number
}

export interface CategoriaData {
    id: number,
    name: string,
    description: string,
    image: string,
    slug: string
}

export const CATEGORIES: CategoriaData[] = [
    {
        id: 1,
        name: "Estrategia",
        description: "lorem",
        image: "assets/img/estrategia.png",
        slug: "estrategia"
    },
    {
        id: 2,
        name: "Cartas",
        description: "lorem",
        image: "assets/img/cartas.png",
        slug: "cartas"
    },
    {
        id: 3,
        name: "Familiares",
        description: "lorem",
        image: "assets/img/familiares.png",
        slug: "familiares"
    },
    {
        id: 4,
        name: "Deducción",
        description: "lorem",
        image: "assets/img/decuccion.png",
        slug: "deduccion"
    }
];

export const PRODUCTOS: ProductoData[] = [
    {
        id: 1,
        slug: "ajedrez",
        category: "Estrategia",
        image: "assets/img/productos/ajedrez.png",
        name: "Ajedrez",
        description: "Juego de estrategia clásico donde dos jugadores enfrentan sus piezas para dar jaque mate al rey rival.",
        price: 11990,
        discount_amount: 550,
        stock: 100
    },
    {
        id: 2,
        slug: "catan",
        category: "Estrategia",
        image: "assets/img/productos/catan.png",
        name: "Catan",
        description: "Juego de estrategia y comercio donde debes construir aldeas, caminos y negociar recursos para expandirte.",
        price: 11990,
        discount_amount: 550,
        stock: 100
    },
    {
        id: 3,
        slug: "risk",
        category: "Estrategia",
        image: "assets/img/productos/risk.png",
        name: "Risk",
        description: "Juego de conquista mundial en el que los jugadores luchan por dominar territorios y continentes.",
        price: 11990,
        discount_amount: 550,
        stock: 100
    },
    {
        id: 4,
        slug: "uno",
        category: "Cartas",
        image: "assets/img/productos/uno.png",
        name: "UNO",
        description: "Juego de cartas rápido y divertido donde debes quedarte sin cartas antes que los demás usando colores y habilidades especiales.",
        price: 11990,
        discount_amount: 550,
        stock: 100
    },
    {
        id: 5,
        slug: "exploding-kittens",
        category: "Cartas",
        image: "assets/img/productos/exploding-kittens.png",
        name: "Exploding Kittens",
        description: "Juego de cartas caótico y humorístico donde debes evitar explotar mientras saboteas a otros jugadores.",
        price: 11990,
        discount_amount: 550,
        stock: 100
    },
    {
        id: 6,
        slug: "cards-against-humanity",
        category: "Cartas",
        image: "assets/img/productos/cards-against-humanity.png",
        name: "Cards Against Humanity",
        description: "Juego de cartas para adultos basado en humor negro y respuestas absurdas a distintas frases.",
        price: 11990,
        discount_amount: 550,
        stock: 100
    },
    {
        id: 7,
        slug: "monopoly",
        category: "Familiares",
        image: "assets/img/productos/monopoly.png",
        name: "Monopoly",
        description: "Clásico juego de compra y venta de propiedades donde el objetivo es hacer quebrar a tus oponentes.",
        price: 11990,
        discount_amount: null,
        stock: 100
    },
    {
        id: 8,
        slug: "jenga",
        category: "Familiares",
        image: "assets/img/productos/jenga.png",
        name: "Jenga",
        description: "Juego de habilidad y equilibrio donde los jugadores retiran bloques de una torre sin derribarla.",
        price: 11990,
        discount_amount: 550,
        stock: 100
    },
    {
        id: 9,
        slug: "pictionary",
        category: "Familiares",
        image: "assets/img/productos/pictionary.png",
        name: "Pictionary",
        description: "Juego de dibujo y adivinanzas en equipo donde debes representar palabras mediante ilustraciones rápidas.",
        price: 11990,
        discount_amount: 550,
        stock: 100
    },
    {
        id: 10,
        slug: "clue",
        category: "Deducción",
        image: "assets/img/productos/clue.png",
        name: "Clue",
        description: "Juego de misterio y deducción donde debes descubrir quién cometió el crimen, con qué arma y en qué lugar.",
        price: 11990,
        discount_amount: null,
        stock: 100
    },
    {
        id: 11,
        slug: "deception-murder-hong-kong",
        category: "Deducción",
        image: "assets/img/productos/deception-murder-hong-kong.png",
        name: "Deception: Murder in Hong Kong",
        description: "Juego de deducción social donde un jugador es el asesino y los demás deben resolver el caso usando pistas.",
        price: 11990,
        discount_amount: 550,
        stock: 100
    },
    {
        id: 12,
        slug: "mysterium",
        category: "Deducción",
        image: "assets/img/productos/mysterium.png",
        name: "Mysterium",
        description: "Juego cooperativo de misterio donde un fantasma se comunica mediante visiones para ayudar a resolver un asesinato.",
        price: 11990,
        discount_amount: 550,
        stock: 100
    }
];
