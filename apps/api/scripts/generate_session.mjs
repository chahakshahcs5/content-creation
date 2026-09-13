#!/usr/bin/env node
/**
 * Generate ig_session.json from browser cookies.
 *
 * Steps:
 *   1. Log in to Instagram in your browser
 *   2. Open DevTools → Application → Cookies → https://www.instagram.com
 *   3. Copy the values for: sessionid, csrftoken, ds_user_id, mid, ig_did, rur
 *   4. Run:  node scripts/generate_session.mjs
 */

import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createInterface } from 'readline';
import { randomUUID } from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SESSION_FILE = join(__dirname, '..', 'ig_session.json');

const rl = createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((resolve) => rl.question(q, resolve));

function generateAndroidDeviceId() {
  const hex = randomUUID().replace(/-/g, '').slice(0, 16);
  return `android-${hex}`;
}

async function main() {
  console.log('='.repeat(60));
  console.log('  Instagram Session Generator');
  console.log('='.repeat(60));
  console.log();
  console.log('Instructions:');
  console.log('  1. Log in to https://www.instagram.com in your browser');
  console.log('  2. Open DevTools (F12) → Application → Cookies');
  console.log('  3. Click on "https://www.instagram.com"');
  console.log('  4. Copy the values below');
  console.log();

  const sessionid = (await ask('sessionid (REQUIRED): ')).trim();
  if (!sessionid) {
    console.error('Error: sessionid is required!');
    process.exit(1);
  }

  const csrftoken = (await ask('csrftoken (REQUIRED): ')).trim();
  if (!csrftoken) {
    console.error('Error: csrftoken is required!');
    process.exit(1);
  }

  const ds_user_id = (await ask('ds_user_id (REQUIRED): ')).trim();
  if (!ds_user_id) {
    console.error('Error: ds_user_id is required!');
    process.exit(1);
  }

  const mid = (await ask('mid (optional, press Enter to skip): ')).trim() || randomUUID().replace(/-/g, '').slice(0, 28);
  const ig_did = (await ask('ig_did (optional, press Enter to skip): ')).trim() || randomUUID();
  const rur = (await ask('rur (optional, press Enter to skip): ')).trim() || '';

  rl.close();

  const session = {
    uuids: {
      phone_id: randomUUID(),
      uuid: randomUUID(),
      client_session_id: randomUUID(),
      advertising_id: randomUUID(),
      android_device_id: generateAndroidDeviceId(),
      request_id: randomUUID(),
      tray_session_id: randomUUID(),
    },
    cookies: {
      sessionid,
      csrftoken,
      ds_user_id,
      mid,
      ig_did,
      ...(rur ? { rur } : {}),
    },
    device_settings: {
      app_version: '269.0.0.18.75',
      android_version: 26,
      android_release: '8.0.0',
      dpi: '480dpi',
      resolution: '1080x1920',
      manufacturer: 'OnePlus',
      device: 'devitron',
      model: '6T Dev',
      cpu: 'qcom',
      version_code: '314665256',
    },
    user_agent:
      'Instagram 269.0.0.18.75 Android (26/8.0.0; 480dpi; 1080x1920; OnePlus; 6T Dev; devitron; qcom; en_US; 314665256)',
    authorization_data: {
      ds_user_id,
      sessionid,
    },
  };

  writeFileSync(SESSION_FILE, JSON.stringify(session, null, 2));
  console.log();
  console.log(`✅ Session saved to: ${SESSION_FILE}`);
}

main().catch(console.error);
