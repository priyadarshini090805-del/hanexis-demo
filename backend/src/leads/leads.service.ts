import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere } from 'typeorm';
import { Lead, LeadStatus } from './entities/lead.entity';
import { CreateLeadDto, UpdateLeadDto, LeadFilterDto } from './dto/lead.dto';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead) private leadRepo: Repository<Lead>,
  ) {}

  async create(dto: CreateLeadDto, ownerId: string): Promise<Lead> {
    const lead = this.leadRepo.create({ ...dto, ownerId });
    return this.leadRepo.save(lead);
  }

  async findAll(ownerId: string, filter: LeadFilterDto) {
    const { status, search, tag, page = 1, limit = 20 } = filter;
    const where: FindOptionsWhere<Lead> = { ownerId };

    if (status) where.status = status;

    const qb = this.leadRepo.createQueryBuilder('lead')
      .where('lead.ownerId = :ownerId', { ownerId });

    if (status) qb.andWhere('lead.status = :status', { status });
    if (search) {
      qb.andWhere(
        '(lead.name ILIKE :search OR lead.email ILIKE :search OR lead.company ILIKE :search)',
        { search: `%${search}%` }
      );
    }
    if (tag) {
      qb.andWhere(':tag = ANY(lead.tags)', { tag });
    }

    const [leads, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('lead.createdAt', 'DESC')
      .getManyAndCount();

    return { leads, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async findOne(id: string, ownerId: string): Promise<Lead> {
    const lead = await this.leadRepo.findOne({ where: { id } });
    if (!lead) throw new NotFoundException('Lead not found');
    if (lead.ownerId !== ownerId) throw new ForbiddenException();
    return lead;
  }

  async update(id: string, dto: UpdateLeadDto, ownerId: string): Promise<Lead> {
    const lead = await this.findOne(id, ownerId);
    Object.assign(lead, dto);
    return this.leadRepo.save(lead);
  }

  async remove(id: string, ownerId: string): Promise<void> {
    const lead = await this.findOne(id, ownerId);
    await this.leadRepo.remove(lead);
  }

  async bulkImport(leads: CreateLeadDto[], ownerId: string): Promise<{ created: number }> {
    const entities = leads.map(l => this.leadRepo.create({ ...l, ownerId }));
    await this.leadRepo.save(entities);
    return { created: entities.length };
  }

  async getStats(ownerId: string) {
    const stats = await this.leadRepo
      .createQueryBuilder('lead')
      .select('lead.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('lead.ownerId = :ownerId', { ownerId })
      .groupBy('lead.status')
      .getRawMany();

    return {
      total: stats.reduce((sum, s) => sum + parseInt(s.count), 0),
      byStatus: stats.reduce((acc, s) => ({ ...acc, [s.status]: parseInt(s.count) }), {}),
    };
  }
}
