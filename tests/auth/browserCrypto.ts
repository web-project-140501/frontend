/// <reference types="node" />
import { webcrypto } from 'node:crypto'
import { afterEach, beforeEach, vi } from 'vitest'

// jsdom does not implement crypto.subtle. Run the browser code with Node's Web Crypto.
beforeEach(() => vi.stubGlobal('crypto', webcrypto))
afterEach(() => vi.unstubAllGlobals())
