import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { LabelResponseDto } from './dto/label-response.dto.js';
import { ProjectResponseDto } from './dto/project-response.dto.js';
import { WorkflowStateResponseDto } from './dto/workflow-state-response.dto.js';
import {
  toLabelResponse,
  toProjectResponse,
  toWorkflowStateResponse,
} from './project.mappers.js';
import { ProjectService } from './project.service.js';

@ApiTags('projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  @ApiCreatedResponse({ type: ProjectResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid payload' })
  @ApiConflictResponse({ description: 'Project key already exists' })
  async create(@Body() dto: CreateProjectDto): Promise<ProjectResponseDto> {
    return toProjectResponse(await this.projectService.create(dto));
  }

  @Get()
  @ApiOkResponse({ type: ProjectResponseDto, isArray: true })
  async findAll(): Promise<ProjectResponseDto[]> {
    const projects = await this.projectService.findAll();
    return projects.map(toProjectResponse);
  }

  @Get(':key')
  @ApiParam({ name: 'key', example: 'TRL' })
  @ApiOkResponse({ type: ProjectResponseDto })
  @ApiNotFoundResponse({ description: 'Project not found' })
  async findOne(@Param('key') key: string): Promise<ProjectResponseDto> {
    return toProjectResponse(await this.projectService.getByKey(key));
  }

  @Get(':key/workflow-states')
  @ApiParam({ name: 'key', example: 'TRL' })
  @ApiOkResponse({ type: WorkflowStateResponseDto, isArray: true })
  @ApiNotFoundResponse({ description: 'Project not found' })
  async findWorkflowStates(
    @Param('key') key: string,
  ): Promise<WorkflowStateResponseDto[]> {
    const states = await this.projectService.findWorkflowStates(key);
    return states.map(toWorkflowStateResponse);
  }

  @Get(':key/labels')
  @ApiParam({ name: 'key', example: 'TRL' })
  @ApiOkResponse({ type: LabelResponseDto, isArray: true })
  @ApiNotFoundResponse({ description: 'Project not found' })
  async findLabels(@Param('key') key: string): Promise<LabelResponseDto[]> {
    const labels = await this.projectService.findLabels(key);
    return labels.map(toLabelResponse);
  }
}
