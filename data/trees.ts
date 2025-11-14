// app/data/trees.ts
export type BotanicalInfo = {
    height?: string;
    diameter?: string;
    trunk?: string;
    leaves?: string;
    flowers?: string;
    fruit?: string;
};

export type Tree = {
    id: number;
    name: string;
    scientificName: string;
    family: string;
    type?: string;
    rarity?: string;
    image?: string;
    captured?: boolean;
    description: string;
    botanical?: BotanicalInfo;
};

export const trees: Tree[] = [
    {
        id: 1,
        name: "Teca",
        scientificName: "Tectona grandis L.f.",
        family: "Verbenaceae / Lamiaceae",
        type: "Árbol de gran porte",
        rarity: "Común",
        image: "https://agrotendencia.tv/agricultura/cultivos/cultivo-de-teca/",
        captured: true,
        description:
            "Árbol de gran porte que puede alcanzar más de 30 m de altura y diámetros de más de 80 cm en condiciones favorables. Tronco recto, corteza exterior castaño claro / café claro escamosa y agrietada. Hojas grandes, opuestas, ovales, verde oscuro en el haz, tomentosas o blancuzcas en el envés, flores agrupadas en panículas terminales, fruto drupa pequeña.",
        botanical: {
            height: "25-35 m (hasta 40 m óptimas condiciones)",
            diameter: "60-80 cm",
            trunk: "Recto, cilíndrico, corteza café claro, agrietada y escamosa",
            leaves: "Grandes, opuestas, ovaladas; haz verde oscuro, envés blanquecino",
            flowers: "Pequeñas, blancas o crema, en panículas terminales",
            fruit: "Drupa globosa marrón con 1-4 semillas",
        },
    },
    {
        id: 2,
        name: "Bambú",
        scientificName: "Bambusa vulgaris",
        family: "Poaceae",
        type: "Gramínea leñosa",
        rarity: "Común",
        image: undefined,
        captured: false,
        description:
            "Gramínea leñosa de rápido crecimiento. Altura entre 10 y 25 m; tallo de 5 a 15 cm, hueco, cilíndrico con nudos. Hojas alternas, lanceoladas, verde intenso.",
        botanical: {
            height: "10-25 m",
            diameter: "5-15 cm",
            trunk: "Leñoso, cilíndrico, hueco con nudos",
            leaves: "Alternas, alargadas, lanceoladas, verde intenso",
            flowers: "Inflorescencias en racimos o panículas; floración rara",
            fruit: "Cariopsis similar a los cereales",
        },
    },
    {
        id: 3,
        name: "Tempisque",
        scientificName: "Sideroxylon capiri",
        family: "Sapotaceae",
        type: "Árbol de mediano a gran porte",
        rarity: "Raro",
        image: undefined,
        captured: false,
        description:
            "Árbol que alcanza 30-35 m de altura, DAP hasta 80-100 cm. Tronco derecho o anguloso con contrafuertes. Hojas simples, alternas; flores pequeñas amarillas; fruto baya ovoide.",
        botanical: {
            height: "30-35 m",
            diameter: "80-100 cm",
            trunk: "Derecho o anguloso con contrafuertes",
            leaves: "Simples, alternas, 4-22 cm largo, 2.5-9 cm ancho",
            flowers: "Pequeñas, agrupadas en fascículos de 10-15 flores",
            fruit: "Baya ovoide 3-4 cm, amarilla al madurar",
        },
    },
    {
        id: 4,
        name: "Ceiba",
        scientificName: "Ceiba pentandra",
        family: "Malvaceae",
        type: "Árbol forestal de gran porte",
        rarity: "Común",
        image: undefined,
        captured: false,
        description:
            "Árbol de 40-70 m en su hábitat; tronco >2 m, contrafuertes grandes; hojas palmadas, flores grandes blancas o rosadas; fruto cápsula alargada 10-15 cm con semillas en fibra sedosa.",
        botanical: {
            height: "40-70 m",
            diameter: ">2 m",
            trunk: "Recto, contrafuertes grandes",
            leaves: "Palmadas, 5-9 folíolos",
            flowers: "Grandes, blancas o rosadas",
            fruit: "Cápsula 10-15 cm con semillas en fibra sedosa",
        },
    },
    {
        id: 5,
        name: "Pipián",
        scientificName: "Cucurbita argyrosperma",
        family: "Cucurbitaceae",
        type: "Herbácea anual",
        rarity: "Común",
        image: undefined,
        captured: false,
        description:
            "Planta rastrera o trepadora, tallo áspero y ramificado, hojas grandes acorazonadas, flores grandes amarillas, fruto tipo pepónide. Cultivada por semillas y frutos comestibles.",
        botanical: {
            height: "Hasta 5 m",
            diameter: "-",
            trunk: "Rastrero o trepador, ramificado",
            leaves: "Grandes, acorazonadas, ásperas",
            flowers: "Grandes, amarillas, unisexuales",
            fruit: "Pepónide, oval o redondeado, verde con manchas",
        },
    },
];
