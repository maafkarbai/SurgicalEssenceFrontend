import pino from 'pino';

export const safeErrorCode=(error,fallback='UNAVAILABLE')=>/^[A-Z0-9_]{1,40}$/.test(error?.code||'')?error.code:fallback;

export function createLogger({level=process.env.LOG_LEVEL||'info'}={},destination=process.stderr){
 return pino({
  name:'surgical-essence',level,base:undefined,
  // Runtime callers log fixed events/codes, never raw messages or request objects.
  serializers:{err:error=>({type:'Error',code:safeErrorCode(error)})},
  redact:{paths:['msg','req','res','body','payload','headers','email','password','token','secret','authorization','cookie','connectionString','databaseUrl','*.password','*.token','*.secret','*.email'],censor:'[REDACTED]'}
 },destination);
}

export const logger=createLogger();
