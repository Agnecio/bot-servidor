const WebSocket = require('ws');
// Usamos a porta que a plataforma gratuita nos der, ou a 8080 por padrão
const PORT = process.env.PORT || 8080;
const wss = new WebSocket.Server({ port: PORT });

console.log(`=== Servidor da Nuvem Ativo na Porta ${PORT} ===`);

wss.on('connection', (ws) => {
    console.log("[CONECTADO] Seu WhatsApp local se conectou à inteligência na nuvem.");

    ws.on('message', (message) => {
        const dados = JSON.parse(message);

        // Quando o seu celular receber uma mensagem, ele envia para cá
        if (dados.tipo === 'mensagem_recebida') {
            console.log(`Processando texto: "${dados.texto}" enviado por ${dados.cliente}`);

            let resposta = "";

            // --- COLOQUE OS COMANDOS DO SEU BOT AQUI ---
            if (dados.texto.toLowerCase() === 'oi') {
                resposta = `Olá! Teste de bot 100% gratuito rodando pela minha internet.`;
            } else if (dados.texto.toLowerCase() === 'ajuda') {
                resposta = `Menu de Ajuda:\n1. Digite 'oi'\n2. Desligue minha net para ver se caio!`;
            }

            // Se o bot tiver uma resposta, manda de volta para o celular enviar ao cliente
            if (resposta !== "") {
                ws.send(JSON.stringify({
                    tipo: 'enviar_resposta',
                    cliente: dados.cliente,
                    texto: resposta
                }));
            }
        }
    });

    ws.on('close', () => {
        console.log("[DESCONECTADO] O aparelho local perdeu o sinal.");
    });
});