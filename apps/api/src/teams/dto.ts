import { ApiProperty, PartialType } from '@nestjs/swagger';
import { TeamStatus } from '@tms/shared';
import { IsArray, IsEnum, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class CreateTeamDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  managerId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiProperty({ enum: TeamStatus, required: false })
  @IsOptional()
  @IsEnum(TeamStatus)
  status?: TeamStatus;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  memberIds?: string[];
}

export class UpdateTeamDto extends PartialType(CreateTeamDto) {}

export class TeamMembersDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  userIds: string[];
}
