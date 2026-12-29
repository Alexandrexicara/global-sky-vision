export const SOURCE_TYPES=Object.freeze(['owned-telescope','partner-telescope','satellite-imagery','orbital-catalog','recorded-observation','demo']);
export const SOURCE_STATUSES=Object.freeze(['planned','offline','connecting','online','degraded','maintenance','demo']);
export const VISUALIZATION_MODES=Object.freeze(['live-video','recorded-image','satellite-product','orbital-data','demo']);
export function isLiveSource(s){return s?.status==='online'&&s?.mode==='live-video'&&Boolean(s?.verifiedAt)&&Boolean(s?.lastHeartbeatAt);}
export function sourceProvenance(s){return {sourceType:s?.type??'unknown',mode:s?.mode??'unknown',capturedAt:s?.capturedAt??null,receivedAt:s?.receivedAt??null,provider:s?.provider??null,license:s?.license??'unknown'};}