import { IsString, MaxLength, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { WorkspaceRegion } from '../../../database/entities/workspace.entity.js';

export class CreateWorkspaceDto {
  @ApiProperty({ example: 'Acme Inc', maxLength: 200, description: 'Workspace name' })
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiProperty({ enum: WorkspaceRegion, default: WorkspaceRegion.US })
  @IsEnum(WorkspaceRegion)
  region: WorkspaceRegion = WorkspaceRegion.US;
}
