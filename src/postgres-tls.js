import {readFileSync} from 'node:fs';

// Supabase uses its own public CA. Verify certificates and hostnames; never
// replace validation with rejectUnauthorized:false to work around its chain.
export function postgresConnectionOptions(connectionString){
 let url;try{url=new URL(connectionString);}catch{return {connectionString};}
 if(!/(?:\.pooler\.supabase\.com|\.supabase\.co)$/i.test(url.hostname))return {connectionString};
 // pg's URL parser otherwise overrides the explicit verified SSL object.
 for(const key of ['ssl','sslmode','sslrootcert','sslcert','sslkey'])url.searchParams.delete(key);
 return {connectionString:url.toString(),ssl:{ca:readFileSync(new URL('../certs/supabase-root-2021.crt',import.meta.url),'utf8'),rejectUnauthorized:true}};
}
