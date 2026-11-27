// Dados editáveis da página. Troque aqui quando os links e fotos chegarem.
export const site = {
  name: "Alavanca AUVP",
  partners: "Augusto Galego × AUVP",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  // ID do vídeo no YouTube (o trecho depois de "v="). Vazio esconde a seção do vídeo.
  youtubeVideoId: "",
  galegoChannelUrl: "",
  auvpUrl: "https://auvp.com.br",
  // E-mail para pedidos sobre dados pessoais (LGPD). Precisa ser definido antes de publicar.
  privacyEmail: "",
};

export type Person = {
  name: string;
  role: string[];
  // Caminho em /public, ex.: "/team/galego.jpg". null mostra só nome e cargo.
  photo: string | null;
};

export const people: Person[] = [
  {
    name: "Augusto Galego",
    role: ["Criador de conteúdo de tecnologia"],
    photo: "/team/augusto-galego.webp",
  },
  {
    name: "Alyf Mendonça",
    role: ["Tecnologia e Desenvolvimento", "Head de Capacitação e Performance na AUVP"],
    photo: "/team/alyf.webp",
  },
];
