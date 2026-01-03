import { Controller, Post, Body, UseGuards, Get, Param, HttpStatus, HttpCode } from '@nestjs/common';
import { AvailabilityService } from './availability.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { CreateAvailabilityDto } from './dto/availability.dto';

@Controller('availability')
export class AvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.DOCTOR)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createAvailabilityDto: CreateAvailabilityDto) {
    return await this.availabilityService.create(createAvailabilityDto);
  }

  @Get('doctor/:id')
  @HttpCode(HttpStatus.OK)
  async findByDoctor(@Param('id') id: string) {
    return await this.availabilityService.findByDoctorId(id);
  }

  @Get('doctor/:id/grouped')
  @HttpCode(HttpStatus.OK)
  async getDoctorAvailabilityGrouped(@Param('id') id: string) {
    return await this.availabilityService.getDoctorAvailabilityGrouped(id);
  }
}