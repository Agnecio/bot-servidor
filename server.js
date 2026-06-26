import { WebSocketServer } from 'ws'; // Formato moderno de importação

const PORT = process.env.PORT || 8080;
const wss = new WebSocketServer({ port: PORT });

let agenteLocal = null;

wss.on('connection', (ws) => {
    console.log("[CONECTADO] Alguém se conectou ao servidor da nuvem.");

    ws.on('message', (message) => {
        try {
            const dados = JSON.parse(message);

            // 1. Se a mensagem veio do WhatsApp (através do seu PC local)
            if (dados.tipo === 'mensagem_recebida') {
                console.log(`Mensagem recebida do cliente ${dados.cliente}: "${dados.texto}"`);
                
                // MENTE DO BOT: Aqui você cria as respostas automáticas
                let respostaTexto = "Desculpe, não entendi.";
                const textoUsuario = dados.texto.toLowerCase().trim();

                if (textoUsuario === 'oi' || textoUsuario === 'olá') {
                    respostaTexto = "Olá! Eu sou o seu assistente inteligente rodando na nuvem. Como posso ajudar?";
                } else if (textoUsuario === 'ajuda') {
                    respostaTexto = "Comandos disponíveis:\n1. oi\n2. ajuda";
                }

                // Devolve a resposta para o seu PC (agente local) enviar ao cliente
                if (agenteLocal && agenteLocal.readyState === ws.OPEN) {
                    agenteLocal.send(JSON.stringify({
                        tipo: 'enviar_resposta',
                        cliente: dados.cliente,
                        texto: respostaTexto
                    }));
                }
            } 
            // 2. Identifica se quem se conectou foi o seu script do PC (bot-local.js)
            else if (dados.tipo === 'identificar_agente') {
                agenteLocal = ws;
                console.log("[OK] Seu WhatsApp local se conectou à inteligência na nuvem.");
            }

        } catch (erro) {
            console.error("Erro ao processar mensagem:", erro);
        }
    });

    ws.on('close', () => {
        if (ws === agenteLocal) {
            agenteLocal = null;
            console.log("[DESCONECTADO] O WhatsApp local perdeu a conexão com a nuvem.");
        }
    });
});

console.log(`=== Servidor da Nuvem Ativo na Porta ${PORT} ===`);