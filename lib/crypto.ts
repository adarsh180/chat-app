export class E2EECrypto {
  static async generateKeyPair() {
    return await crypto.subtle.generateKey(
      {
        name: 'ECDH',
        namedCurve: 'P-256'
      },
      true,
      ['deriveKey']
    )
  }

  static async exportPublicKey(publicKey: CryptoKey): Promise<string> {
    const exported = await crypto.subtle.exportKey('spki', publicKey)
    const uint8Array = new Uint8Array(exported)
    return btoa(String.fromCharCode.apply(null, Array.from(uint8Array)))
  }

  static async importPublicKey(publicKeyStr: string): Promise<CryptoKey> {
    const binaryString = atob(publicKeyStr)
    const keyData = new Uint8Array(binaryString.length)
    for (let i = 0; i < binaryString.length; i++) {
      keyData[i] = binaryString.charCodeAt(i)
    }
    return await crypto.subtle.importKey(
      'spki',
      keyData,
      { name: 'ECDH', namedCurve: 'P-256' },
      false,
      []
    )
  }

  static async deriveSharedKey(privateKey: CryptoKey, publicKey: CryptoKey): Promise<CryptoKey> {
    return await crypto.subtle.deriveKey(
      { name: 'ECDH', public: publicKey },
      privateKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    )
  }

  static async encryptMessage(message: string, sharedKey: CryptoKey): Promise<{ ciphertext: string; nonce: string }> {
    const encoder = new TextEncoder()
    const data = encoder.encode(message)
    const nonce = crypto.getRandomValues(new Uint8Array(12))
    
    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: nonce },
      sharedKey,
      data
    )

    const ciphertextArray = new Uint8Array(ciphertext)
    return {
      ciphertext: btoa(String.fromCharCode.apply(null, Array.from(ciphertextArray))),
      nonce: btoa(String.fromCharCode.apply(null, Array.from(nonce)))
    }
  }

  static async decryptMessage(ciphertext: string, nonce: string, sharedKey: CryptoKey): Promise<string> {
    const decoder = new TextDecoder()
    const ciphertextBinary = atob(ciphertext)
    const nonceBinary = atob(nonce)
    
    const ciphertextBytes = new Uint8Array(ciphertextBinary.length)
    for (let i = 0; i < ciphertextBinary.length; i++) {
      ciphertextBytes[i] = ciphertextBinary.charCodeAt(i)
    }
    
    const nonceBytes = new Uint8Array(nonceBinary.length)
    for (let i = 0; i < nonceBinary.length; i++) {
      nonceBytes[i] = nonceBinary.charCodeAt(i)
    }

    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: nonceBytes },
      sharedKey,
      ciphertextBytes
    )

    return decoder.decode(decrypted)
  }
}