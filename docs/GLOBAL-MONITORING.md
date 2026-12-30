# Monitoramento Global — integrações e credenciais

A API de monitoramento fica em `/api/v1/monitoring`. As rotas públicas disponíveis são:
- `GET /status`
- `GET /satellites?group=active&search=&limit=100`
- `GET /asteroids?start=YYYY-MM-DD&end=YYYY-MM-DD` (máximo 7 dias)
- `GET /aircraft?lamin=-..&lomin=-..&lamax=..&lomax=..` (bbox máximo 20° por eixo)
- `GET /ships` (retorna explicitamente credencial pendente até ativação do stream AIS)

## Variáveis para cadastrar no Render

| Variável | Obrigatória | Uso |
|---|---|---|
| `NASA_API_KEY` | Recomendada | API NASA/JPL para objetos próximos da Terra. Sem ela, a API usa `DEMO_KEY`, com limite baixo. Obtenha gratuitamente em https://api.nasa.gov/ |
| `AISSTREAM_API_KEY` | Sim, para navios | Chave do serviço AISStream: https://aisstream.io/ . A chave não será exposta no frontend. A integração de streaming permanece pendente de validação da chave e da cobertura. |
| `CELESTRAK` | Não existe variável | Catálogo público CelesTrak, sem chave: https://celestrak.org/ |
| `ADSB` | Não existe variável | Feed comunitário adsb.lol, sem chave; sujeito a cobertura, disponibilidade e fair use: https://adsb.lol/ |

Não cadastre segredos no GitHub nem no frontend. Não envie valores de chaves em mensagens públicas.

## Fontes e limites
- Satélites: CelesTrak GP/TLE. A posição geográfica é calculada pelo backend usando os elementos orbitais e `satellite.js`; não é telemetria direta. Elementos antigos reduzem a precisão.
- Asteroides: NASA/JPL NEO Feed, com data de aproximação, distância, velocidade e indicador de potencial periculosidade. Isso não é previsão de impacto.
- Aeronaves: adsb.lol / ADS-B comunitário. Cobertura não é universal, nem substitui controle de tráfego aéreo.
- Navios: AISStream. Requer chave; cobertura depende de receptores AIS e permissões do serviço. O endpoint não retorna dados fictícios enquanto a integração de streaming não estiver validada.
- Terra: Copernicus STAC já integrado para descoberta de produtos Sentinel. Produtos são imagens/dados com horário de aquisição, não vídeo ao vivo.
- Lixo espacial: o catálogo orbital CelesTrak pode ser filtrado e expandido para objetos catalogados; a precisão e a cobertura dependem dos elementos públicos disponíveis.

## Segurança, uso e conformidade
Dados públicos não significam licença irrestrita de redistribuição. Verifique termos, atribuição, limites e uso comercial de cada provedor antes de revender ou republicar. Os feeds são informativos e não devem ser usados para navegação, despacho, controle de aeronaves/navios ou decisões de segurança crítica.
