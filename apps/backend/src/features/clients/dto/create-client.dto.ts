import {
  IsEnum,
  IsOptional,
  IsUUID,
  IsDefined,
  ValidateIf,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ClientType } from '../../../database/entities/client.entity.js';

@ValidatorConstraint({ name: 'noParentForIndividual', async: false })
class NoParentForIndividualConstraint implements ValidatorConstraintInterface {
  validate(parentId: unknown, args: ValidationArguments) {
    const obj = args.object as { type: ClientType };
    if (obj.type !== ClientType.INDIVIDUAL) return true;
    return parentId == null || parentId === '';
  }

  defaultMessage() {
    return 'parent_id must not be set when type is INDIVIDUAL';
  }
}

export class CreateClientDto {
  @ApiProperty({ enum: ClientType, example: ClientType.INDIVIDUAL })
  @IsEnum(ClientType)
  type: ClientType;

  @ApiPropertyOptional({ description: 'Required when type is CHILD; must be omitted for INDIVIDUAL', format: 'uuid' })
  @ValidateIf((o: CreateClientDto) => o.type === ClientType.CHILD)
  @IsDefined({ message: 'parent_id is required when type is CHILD' })
  @ValidateIf((o: CreateClientDto) => o.type === ClientType.CHILD)
  @IsUUID(undefined, { message: 'parent_id must be a valid UUID when type is CHILD' })
  @Validate(NoParentForIndividualConstraint)
  @IsOptional()
  parentId?: string | null;
}
