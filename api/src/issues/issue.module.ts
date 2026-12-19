import { Module } from '@nestjs/common';
import { ProjectModule } from '../projects/project.module.js';
import { IssueController } from './issue.controller.js';
import { IssueRepository } from './issue.repository.js';
import { IssueService } from './issue.service.js';

@Module({
  imports: [ProjectModule],
  controllers: [IssueController],
  providers: [IssueService, IssueRepository],
})
export class IssueModule {}
