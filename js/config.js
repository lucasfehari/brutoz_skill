/* BRUTOZ · tudo que muda na venda mora aqui. */
window.BZ = window.BZ || {};
BZ.CONFIG = {
  checkout: "https://pay.cakto.com.br/3dhksio_1589131", // link da Cakto. Vazio = o botão avisa que ainda não há link
  suporte: "timefehari@gmail.com",
  instagram: "https://www.instagram.com/lucasfehari/",
  rosto: "midia/lucas-rosto.webp", // foto pequena da abertura
  somDosExemplos: true,         // false = os vídeos da galeria ficam mudos e o botão "Ouvir" some
  convite: 15,                  // segundos até abrir a janela do bônus. 0 = não abre
  levar: ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "src", "sck"], // vão junto até o checkout
};
