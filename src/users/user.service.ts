import { Injectable, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UserRole } from '../common/enums/user-role.enum';

export type CreateUserDto = {
  name: string;
  email: string;
  password: string | null;
  role: UserRole;
  mobile_number?: string | null;
  date_of_birth?: Date | null;
};

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { name, email, password, role, mobile_number, date_of_birth } = createUserDto;

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const user = new User();
    user.name = name;
    user.email = email;
    user.password = password;
    user.role = role;
    user.mobile_number = mobile_number || null;
    user.date_of_birth = date_of_birth || null;

    try {
      return await this.userRepository.save(user);
    } catch (error) {
      throw new InternalServerErrorException('Error creating user');
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { email } });
  }

  async findById(user_id: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { user_id } });
  }

  async findAll(): Promise<User[]> {
    return await this.userRepository.find();
  }
}