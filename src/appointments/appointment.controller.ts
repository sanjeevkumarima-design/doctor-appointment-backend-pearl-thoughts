import { Controller, Get, Post, Body, Param, UseGuards, HttpStatus, HttpCode, Patch, Query, Req } from '@nestjs/common';
import { AppointmentService } from './appointment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import type { Request } from 'express';

@Controller('appointments')
export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PATIENT)
  @HttpCode(HttpStatus.CREATED)
  async create(@Req() req: Request, @Body() createAppointmentDto: CreateAppointmentDto) {
    const userId = (req as any).user?.user_id;
    if (!userId) {
      throw new Error('User ID not found in request');
    }
    return await this.appointmentService.bookAppointment(createAppointmentDto, userId);
  }

  @Get('doctor/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.DOCTOR)
  @HttpCode(HttpStatus.OK)
  async findByDoctor(@Param('id') id: string) {
    return await this.appointmentService.findByDoctorId(id);
  }

  @Get('patient/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PATIENT)
  @HttpCode(HttpStatus.OK)
  async findByPatient(@Param('id') id: string) {
    return await this.appointmentService.findByPatientId(id);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PATIENT, UserRole.DOCTOR)
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string) {
    return await this.appointmentService.findById(id);
  }

  @Patch(':id/cancel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PATIENT, UserRole.DOCTOR)
  @HttpCode(HttpStatus.OK)
  async cancelAppointment(@Req() req: Request, @Param('id') id: string) {
    const userId = (req as any).user?.user_id;
    const userRole = (req as any).user?.role;
    if (!userId || !userRole) {
      throw new Error('User ID or role not found in request');
    }
    return await this.appointmentService.cancelAppointment(id, userId, userRole);
  }

  @Get('view-appointments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PATIENT, UserRole.DOCTOR)
  @HttpCode(HttpStatus.OK)
  async viewAppointments(
    @Req() req: Request,
    @Query('type') viewType?: string,
  ) {
    const userId = (req as any).user?.user_id;
    const userRole = (req as any).user?.role;
    if (!userId || !userRole) {
      throw new Error('User ID or role not found in request');
    }
    return await this.appointmentService.viewAppointments(userId, userRole, viewType);
  }
}