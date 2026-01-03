import { Controller, Get, Post, Body, Param, Query, UseGuards, HttpStatus, HttpCode, Patch } from '@nestjs/common';
import { DoctorService } from './doctor.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { UpdateScheduleTypeDto } from './dto/update-schedule-type.dto';

@Controller('doctors')
export class DoctorController {
  constructor(private readonly doctorService: DoctorService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(
    @Query('search') search?: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return await this.doctorService.findAll(search, page, limit);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string) {
    return await this.doctorService.findById(id);
  }

  @Post('availability')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.DOCTOR)
  @HttpCode(HttpStatus.CREATED)
  async setAvailability(@Body() availabilityData: any) {
    // Implementation for setting doctor availability
    return { message: 'Availability set successfully' };
  }

  @Patch(':id/schedule_type')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.DOCTOR)
  @HttpCode(HttpStatus.OK)
  async updateScheduleType(
    @Param('id') id: string,
    @Body() updateScheduleTypeDto: UpdateScheduleTypeDto,
  ) {
    return await this.doctorService.updateScheduleType(id, updateScheduleTypeDto);
  }
}