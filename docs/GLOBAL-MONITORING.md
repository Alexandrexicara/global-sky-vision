# Monitoramento Global — Terra e espaço

API: `/api/v1/monitoring`

## Módulos
- `GET /status`: situação das fontes.
- `GET /satellites?group=active&search=&limit=100`: catálogo orbital CelesTrak; posição calculada pelo backend via TLE/GP e satellite.js.
- `GET /asteroids?start=YYYY-MM-DD&end=YYYY-MM-DD`: asteroides e objetos próximos da Terra, até sete dias.
- `GET /earth-events?days=30`: eventos naturais e ambientais globais via NASA EONET (incêndios, tempestades, vulcões e outros eventos catalogados).
- `GET /solar-activity?start=YYYY-MM-DD&end=YYYY-MM-DD`: erupções solares, ejeções de massa coronal e tempestades geomagnéticas via NASA DONKI, até 30 dias.
- Copernicus STAC já está integrado em `/api/v1/integrations/copernicus` para catálogo e busca de produtos Sentinel.

## Credenciais no Render
| Variável | Obrigatória | Obtenção |
|---|---|---|
| `NASA_API_KEY` | Recomendada para maior limite | Chave gratuita em https://api.nasa.gov/ . Sem ela, usa DEMO_KEY com limites restritos. |

CelesTrak, NASA EONET e Copernicus STAC não exigem chave para os endpoints públicos usados aqui. Nunca coloque credenciais no frontend ou no GitHub.

## Limites e transparência
- Satélites: elementos orbitais públicos (TLE/GP); a posição é propagada/calculada, não telemetria instantânea. A precisão cai com a idade dos elementos.
- Asteroides: previsões de aproximação NASA/JPL; objeto potencialmente perigoso não significa colisão iminente.
- Eventos da Terra: catálogo de eventos e observações, não sensor próprio nem garantia de cobertura global em tempo real.
- Atividade solar: registros DONKI de eventos de clima espacial.
- Sentinel/Copernicus: produtos de observação da Terra com data/hora de aquisição; não são vídeo ao vivo.
- Dados públicos ainda têm termos, atribuição, limites e licenças. Verificar condições de redistribuição e uso comercial antes de monetizar.

O produto é informativo e não substitui alertas oficiais, serviços de defesa planetária, meteorologia ou sistemas de segurança.
