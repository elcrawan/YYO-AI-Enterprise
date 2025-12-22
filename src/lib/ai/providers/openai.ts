// YYO Agent AI - OpenAI Provider
// مقدم خدمة OpenAI للذكاء الاصطناعي

import { AIProviderType, AIMessageRole } from '@prisma/client'
import { AIProvider, AIMessage, AIResponse } from '../gateway'
import OpenAI from 'openai'

export class OpenAIProvider implements AIProvider {
  name = 'OpenAI'
  type = AIProviderType.OPENAI
  private client: OpenAI
  private config: {
    apiKey: string
    model: string
    temperature: number
    maxTokens: number
    timeout: number
  }

  constructor(config: {
    apiKey: string
    model?: string
    temperature?: number
    maxTokens?: number
    timeout?: number
  }) {
    this.config = {
      model: 'gpt-4-turbo-preview',
      temperature: 0.7,
      maxTokens: 4096,
      timeout: 30000,
      ...config
    }

    this.client = new OpenAI({
      apiKey: this.config.apiKey,
      timeout: this.config.timeout
    })
  }

  async isAvailable(): Promise<boolean> {
    try {
      await this.client.models.list()
      return true
    } catch (error) {
      console.error('OpenAI provider not available:', error)
      return false
    }
  }

  async generateResponse(
    messages: AIMessage[],
    options?: {
      context?: string
      departmentId?: string
      userId?: string
      stream?: boolean
    }
  ): Promise<AIResponse> {
    const startTime = Date.now()

    try {
      // Convert messages to OpenAI format
      const openaiMessages = messages.map(msg => ({
        role: this.convertRole(msg.role),
        content: msg.content
      }))

      // Add system context if provided
      if (options?.context) {
        openaiMessages.unshift({
          role: 'system',
          content: `Context: ${options.context}. Please respond in Arabic and English as appropriate for the user's query.`
        })
      }

      const completion = await this.client.chat.completions.create({
        model: this.config.model,
        messages: openaiMessages as any,
        temperature: this.config.temperature,
        max_tokens: this.config.maxTokens,
        stream: false
      })

      const processingTime = Date.now() - startTime
      const tokens = completion.usage?.total_tokens || 0
      const cost = this.calculateCost(tokens)

      return {
        content: completion.choices[0]?.message?.content || '',
        tokens,
        cost,
        processingTime,
        provider: this.name,
        model: this.config.model,
        metadata: {
          finishReason: completion.choices[0]?.finish_reason,
          usage: completion.usage,
          departmentId: options?.departmentId,
          userId: options?.userId
        }
      }
    } catch (error) {
      throw new Error(`OpenAI API error: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  estimateCost(messages: AIMessage[]): number {
    // Rough estimation: ~4 characters per token
    const totalChars = messages.reduce((sum, msg) => sum + msg.content.length, 0)
    const estimatedTokens = Math.ceil(totalChars / 4)
    return this.calculateCost(estimatedTokens)
  }

  getModels(): string[] {
    return [
      'gpt-4-turbo-preview',
      'gpt-4',
      'gpt-3.5-turbo',
      'gpt-3.5-turbo-16k'
    ]
  }

  private convertRole(role: AIMessageRole): 'system' | 'user' | 'assistant' {
    switch (role) {
      case AIMessageRole.SYSTEM:
        return 'system'
      case AIMessageRole.USER:
        return 'user'
      case AIMessageRole.ASSISTANT:
        return 'assistant'
      default:
        return 'user'
    }
  }

  private calculateCost(tokens: number): number {
    // GPT-4 pricing: $0.03 per 1K input tokens, $0.06 per 1K output tokens
    // Simplified calculation assuming 50/50 split
    const inputCost = (tokens * 0.5) * (0.03 / 1000)
    const outputCost = (tokens * 0.5) * (0.06 / 1000)
    return inputCost + outputCost
  }

  // Specialized methods for different use cases
  async generateAnalysis(
    data: any,
    query: string,
    departmentId?: string
  ): Promise<AIResponse> {
    const messages: AIMessage[] = [
      {
        role: AIMessageRole.SYSTEM,
        content: `You are an expert data analyst. Analyze the provided data and answer questions about it in both Arabic and English. Provide insights, trends, and actionable recommendations.`
      },
      {
        role: AIMessageRole.USER,
        content: `Data: ${JSON.stringify(data, null, 2)}\n\nAnalysis Request: ${query}`
      }
    ]

    return this.generateResponse(messages, {
      context: 'data_analysis',
      departmentId
    })
  }

  async generateWorkflowSuggestion(
    taskDescription: string,
    departmentType: string
  ): Promise<AIResponse> {
    const messages: AIMessage[] = [
      {
        role: AIMessageRole.SYSTEM,
        content: `You are a workflow optimization expert. Create efficient workflows for business tasks. Respond in Arabic and English.`
      },
      {
        role: AIMessageRole.USER,
        content: `Task: ${taskDescription}\nDepartment: ${departmentType}\n\nSuggest an optimal workflow with clear steps, responsible roles, and estimated timeframes.`
      }
    ]

    return this.generateResponse(messages, {
      context: 'workflow_optimization'
    })
  }

  async generateReport(
    reportType: string,
    data: any,
    parameters: any
  ): Promise<AIResponse> {
    const messages: AIMessage[] = [
      {
        role: AIMessageRole.SYSTEM,
        content: `You are a business intelligence expert. Generate comprehensive reports based on data. Use both Arabic and English as appropriate.`
      },
      {
        role: AIMessageRole.USER,
        content: `Report Type: ${reportType}\nData: ${JSON.stringify(data)}\nParameters: ${JSON.stringify(parameters)}\n\nGenerate a detailed report with insights and recommendations.`
      }
    ]

    return this.generateResponse(messages, {
      context: 'report_generation'
    })
  }

  async generateTaskSuggestions(
    context: string,
    departmentId: string,
    userRole: string
  ): Promise<AIResponse> {
    const messages: AIMessage[] = [
      {
        role: AIMessageRole.SYSTEM,
        content: `You are a productivity assistant. Suggest relevant tasks and priorities based on context and role. Respond in Arabic and English.`
      },
      {
        role: AIMessageRole.USER,
        content: `Context: ${context}\nDepartment: ${departmentId}\nRole: ${userRole}\n\nSuggest 5-10 relevant tasks with priorities and estimated completion times.`
      }
    ]

    return this.generateResponse(messages, {
      context: 'task_suggestions',
      departmentId
    })
  }
}

