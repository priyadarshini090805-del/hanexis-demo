import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { GenerateMessageDto, MessageType } from './dto/ai.dto';

@Injectable()
export class AiService {
  private openai: OpenAI;

  constructor(private config: ConfigService) {
    this.openai = new OpenAI({
      apiKey: this.config.get('OPENAI_API_KEY'),
    });
  }

  private getPromptTemplate(dto: GenerateMessageDto): string {
    const { type, leadName, company, title, context, tone = 'professional' } = dto;
    const person = `${leadName}${title ? `, ${title}` : ''}${company ? ` at ${company}` : ''}`;

    const templates: Record<MessageType, string> = {
      [MessageType.CONNECTION]: `Write a personalized LinkedIn connection request message to ${person}.
Tone: ${tone}. Keep it under 300 characters. Do not be salesy.
${context ? `Context: ${context}` : ''}
Make it feel genuine and specific to their profile.`,

      [MessageType.FOLLOWUP]: `Write a follow-up message to ${person} who hasn't responded to a previous outreach.
Tone: ${tone}. Keep it concise (2-3 sentences).
${context ? `Previous context: ${context}` : ''}
Add value, don't just ask if they saw your last message.`,

      [MessageType.SALES_PITCH]: `Write a personalized sales pitch message to ${person}.
Tone: ${tone}. Keep it to 3-4 short paragraphs.
${context ? `Context: ${context}` : ''}
Focus on their pain points, present a clear value proposition, and end with a soft CTA.`,
    };

    return templates[type];
  }

  async generateMessage(dto: GenerateMessageDto): Promise<{ message: string; type: string }> {
    try {
      const prompt = this.getPromptTemplate(dto);
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert B2B sales copywriter specializing in personalized outreach. Write messages that feel human, specific, and valuable. Never use generic templates.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.8,
        max_tokens: 500,
      });

      const message = response.choices[0].message.content?.trim() || '';
      return { message, type: dto.type };
    } catch (error) {
      throw new InternalServerErrorException('Failed to generate message: ' + error.message);
    }
  }

  async getPromptLibrary() {
    return {
      templates: [
        {
          id: 'connection-1',
          name: 'Mutual Interest Connection',
          type: MessageType.CONNECTION,
          description: 'Connect based on shared professional interests',
          variables: ['leadName', 'company', 'sharedInterest'],
        },
        {
          id: 'followup-1',
          name: 'Value-Add Follow-up',
          type: MessageType.FOLLOWUP,
          description: 'Follow up with a relevant resource or insight',
          variables: ['leadName', 'previousTopic', 'resource'],
        },
        {
          id: 'pitch-1',
          name: 'Problem-Solution Pitch',
          type: MessageType.SALES_PITCH,
          description: 'Address a specific pain point with your solution',
          variables: ['leadName', 'company', 'painPoint', 'solution'],
        },
      ],
    };
  }
}
