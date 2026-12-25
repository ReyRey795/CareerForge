/// <reference lib="webworker" />

import mammoth from 'mammoth'

const worker = self as unknown as DedicatedWorkerGlobalScope

worker.onmessage = async (event: MessageEvent<ArrayBuffer>) => {
  try {
    const result = await mammoth.extractRawText({
      arrayBuffer: event.data,
    })

    worker.postMessage({ text: result.value })
  } catch {
    worker.postMessage({ error: 'Unable to read this Word document.' })
  }
}