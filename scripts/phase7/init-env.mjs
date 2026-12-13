import {randomBytes} from 'node:crypto';
import {writeFileSync, existsSync} from 'node:fs';
const path = '.env.phase7';
if (existsSync(path)) { console.log('Existing .env.phase7 preserved.'); process.exit(0); }
const key = () => randomBytes(32).toString('hex');
writeFileSync(path, `PC7_DB_PASSWORD=${key()}
PC7_JWT_SECRET=${key()}
PC7_AI_TOKEN=${key()}
PC7_DEMO_PASSWORD=PeopleCoreDemo!2026
PC7_PORT=8091
PC7_AI_PROVIDER=extractive
PC7_MODEL=openai/gpt-oss-20b
PC7_AI_ENABLED=true
`, {flag:'wx', mode:0o600});
console.log('Created .env.phase7 for an isolated synthetic demo. Do not commit it.');
