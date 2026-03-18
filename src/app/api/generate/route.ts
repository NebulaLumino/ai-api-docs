import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || 'sk-48987c1a1dc246ecb1b52a01647e8b16',
  baseURL: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
})

export async function POST(request: NextRequest) {
  try {
    const { code, language } = await request.json()

    if (!code) {
      return NextResponse.json({ error: 'Code is required' }, { status: 400 })
    }

    const completion = await openai.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `You are an API documentation expert. Generate clear documentation for the provided code.
Include: endpoint descriptions, parameters, request/response examples, error codes.`,
        },
        { role: 'user', content: `Language: ${language || 'auto'}\n\nCode:\n${code}` },
      ],
      temperature: 0.3,
      max_tokens: 2000,
    })

    const response = completion.choices[0]?.message?.content

    if (!response) {
      return NextResponse.json({ error: 'No response from AI' }, { status: 500 })
    }

    return NextResponse.json({ documentation: response })
  } catch (error) {
    console.error('Doc generation error:', error)
    return NextResponse.json({ error: 'Failed to generate docs' }, { status: 500 })
  }
}
