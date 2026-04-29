import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { User } from '../../auth/entities/user.entity';

export enum MessageType {
  CONNECTION = 'connection',
  FOLLOWUP = 'followup',
  SALES_PITCH = 'sales_pitch',
}

@Entity('ai_prompts')
export class AiPrompt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  leadId: string;

  @Column({ type: 'enum', enum: MessageType })
  messageType: MessageType;

  @Column({ type: 'text' })
  generatedMessage: string;

  @Column({ type: 'text', nullable: true })
  promptUsed: string;

  @Column({ nullable: true })
  tone: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @CreateDateColumn()
  createdAt: Date;
}
