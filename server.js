import express from 'express'

const app = express()
const PORT = 3847

app.use(express.json())

app.post('/api/generate', async (req, res) => {
  const { prompt, model, apiKey } = req.body
  if (!prompt || !model || !apiKey) return res.status(400).json({ error: 'prompt, model and apiKey required' })

  try {
    const response = await fetch(`https://router.huggingface.co/hf-inference/models/${model}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: prompt }),
    })

    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      return res.status(response.status).json({ error: err.error || `HF API error ${response.status}` })
    }

    const buffer = Buffer.from(await response.arrayBuffer())
    res.set('Content-Type', response.headers.get('content-type') || 'image/jpeg')
    res.send(buffer)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.get('/api/health', (req, res) => res.json({ ok: true }))

app.listen(PORT, '127.0.0.1', () => console.log(`Backend running on 127.0.0.1:${PORT}`))
