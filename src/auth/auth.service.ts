import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UserService } from '../users/user.service';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../common/enums/user-role.enum';

export type LoginResponse = {
  access_token: string;
  user: {
    user_id: string;
    email: string;
    role: UserRole;
    name: string;
  };
};

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private userService: UserService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.userService.findByEmail(email);
    if (user && user.password && (await bcrypt.compare(pass, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any): Promise<LoginResponse> {
    const payload = { 
      email: user.email, 
      sub: user.user_id, 
      role: user.role 
    };
    
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        user_id: user.user_id,
        email: user.email,
        role: user.role,
        name: user.name,
      }
    };
  }

  async register(
    name: string, 
    email: string, 
    password: string, 
    role: UserRole,
    mobile_number?: string,
    date_of_birth?: Date
  ): Promise<LoginResponse> {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await this.userService.create({
      name,
      email,
      password: hashedPassword,
      role,
      mobile_number: mobile_number || null,
      date_of_birth: date_of_birth || null,
    });
    
    return this.login(user);
  }

  async googleLogin(req: any) {
    if (!req.user) {
      throw new UnauthorizedException('No user from Google');
    }

    // Check if user already exists
    let user = await this.userService.findByEmail(req.user.email);
    
    if (!user) {
      // Create new user
      user = await this.userService.create({
        name: req.user.name,
        email: req.user.email,
        password: null, // Google users don't have a password
        role: UserRole.PATIENT, // Default to patient for Google users
      });
    }

    const payload = { 
      email: user.email, 
      sub: user.user_id, 
      role: user.role 
    };
    
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        user_id: user.user_id,
        email: user.email,
        role: user.role,
        name: user.name,
      }
    };
  }
}