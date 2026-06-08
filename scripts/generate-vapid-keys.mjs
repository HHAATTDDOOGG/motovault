#!/usr/bin/env node
/**
 * MotoVault — VAPID Key Generator
 * Run: node scripts/generate-vapid-keys.mjs
 */

import { webcrypto } from 'node:crypto'

const { subtle } = webcrypto

function arrayBufferToBase64Url(buffer) {
  const bytes = new Uint8Array(buffer)
  let str = ''
  for (const byte of bytes) str += String.fromCharCode(byte)
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

async function generateVAPIDKeys() {
  const keyPair = await subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveKey', 'deriveBits']
  )

  const publicKeyRaw  = await subtle.exportKey('raw',     keyPair.publicKey)
  const privateKeyRaw = await subtle.exportKey('pkcs8',   keyPair.privateKey)

  // For VAPID we need the raw 32-byte private key, extracted from pkcs8
  const privateBytes = new Uint8Array(privateKeyRaw).slice(36, 68)

  const publicKey  = arrayBufferToBase64Url(publicKeyRaw)
  const privateKey = arrayBufferToBase64Url(privateBytes)

  console.log('\n✅ VAPID Keys generated successfully!\n')
  console.log('Add these to your .env file:\n')
  console.log(`VITE_VAPID_PUBLIC_KEY=${publicKey}`)
  console.log(`VAPID_PRIVATE_KEY=${privateKey}`)
  console.log(`VAPID_SUBJECT=mailto:your@email.com`)
  console.log('\n⚠️  Keep VAPID_PRIVATE_KEY secret — never expose it in client code.\n')
}

generateVAPIDKeys().catch(console.error)
