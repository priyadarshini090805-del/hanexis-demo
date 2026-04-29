import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { GenerateMessageDto } from './dto/ai.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('AI Personalization')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private aiService: AiService) {}

  @Post('generate')
  @ApiOperation({ summary: 'Generate personalized outreach message' })
  generateMessage(@Body() dto: GenerateMessageDto) {
    return this.aiService.generateMessage(dto);
  }

  @Get('prompts')
  @ApiOperation({ summary: 'Get prompt template library' })
  getPromptLibrary() {
    return this.aiService.getPromptLibrary();
  }
}
