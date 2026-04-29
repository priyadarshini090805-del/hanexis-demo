import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum MessageType {
  CONNECTION = 'connection',
  FOLLOWUP = 'followup',
  SALES_PITCH = 'sales_pitch',
}

export class GenerateMessageDto {
  @ApiProperty({ enum: MessageType })
  @IsEnum(MessageType)
  type: MessageType;

  @ApiProperty({ example: 'Jane Smith' })
  @IsString()
  leadName: string;

  @ApiPropertyOptional({ example: 'Acme Corp' })
  @IsString()
  @IsOptional()
  company?: string;

  @ApiPropertyOptional({ example: 'VP of Sales' })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional({ example: 'We both attended a fintech summit last week' })
  @IsString()
  @IsOptional()
  context?: string;

  @ApiPropertyOptional({ example: 'Professional but warm' })
  @IsString()
  @IsOptional()
  tone?: string;
}
