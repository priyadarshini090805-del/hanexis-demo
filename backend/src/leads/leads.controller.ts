import {
  Controller, Get, Post, Put, Delete, Body,
  Param, Query, UseGuards, Request
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { LeadsService } from './leads.service';
import { CreateLeadDto, UpdateLeadDto, LeadFilterDto } from './dto/lead.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Leads')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('leads')
export class LeadsController {
  constructor(private leadsService: LeadsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new lead' })
  create(@Body() dto: CreateLeadDto, @Request() req) {
    return this.leadsService.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all leads with filtering & pagination' })
  findAll(@Query() filter: LeadFilterDto, @Request() req) {
    return this.leadsService.findAll(req.user.id, filter);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get lead statistics' })
  getStats(@Request() req) {
    return this.leadsService.getStats(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single lead' })
  findOne(@Param('id') id: string, @Request() req) {
    return this.leadsService.findOne(id, req.user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update lead' })
  update(@Param('id') id: string, @Body() dto: UpdateLeadDto, @Request() req) {
    return this.leadsService.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete lead' })
  remove(@Param('id') id: string, @Request() req) {
    return this.leadsService.remove(id, req.user.id);
  }

  @Post('bulk-import')
  @ApiOperation({ summary: 'Bulk import leads' })
  bulkImport(@Body() body: { leads: CreateLeadDto[] }, @Request() req) {
    return this.leadsService.bulkImport(body.leads, req.user.id);
  }
}
