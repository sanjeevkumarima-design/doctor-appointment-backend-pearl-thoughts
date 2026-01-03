import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateDoctorAppointmentTables1703583840000 implements MigrationInterface {
  name = 'CreateDoctorAppointmentTables1703583840000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create users table
    await queryRunner.query(`
      CREATE TABLE users (
        user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR NOT NULL,
        email VARCHAR UNIQUE NOT NULL,
        mobile_number VARCHAR,
        role VARCHAR(20) NOT NULL,
        date_of_birth DATE,
        password VARCHAR,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create patients table
    await queryRunner.query(`
      CREATE TABLE patients (
        patient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID UNIQUE NOT NULL,
        medical_history TEXT,
        allergies TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      )
    `);

    // Create doctors table
    await queryRunner.query(`
      CREATE TABLE doctors (
        doctor_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID UNIQUE NOT NULL,
        specialization VARCHAR NOT NULL,
        experience_years INTEGER NOT NULL,
        award VARCHAR,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      )
    `);

    // Create services table
    await queryRunner.query(`
      CREATE TABLE services (
        service_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        service_name VARCHAR NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create doctor_service junction table
    await queryRunner.query(`
      CREATE TABLE doctor_service (
        doctor_id UUID NOT NULL,
        service_id UUID NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (doctor_id, service_id),
        FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id) ON DELETE CASCADE,
        FOREIGN KEY (service_id) REFERENCES services(service_id) ON DELETE CASCADE
      )
    `);

    // Create doctor_availability table
    await queryRunner.query(`
      CREATE TABLE doctor_availability (
        availability_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        doctor_id UUID NOT NULL,
        day_of_week VARCHAR(10) NOT NULL,
        session VARCHAR(10) NOT NULL,
        start_time TIME NOT NULL,
        end_time TIME NOT NULL,
        status VARCHAR(15) DEFAULT 'AVAILABLE',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id) ON DELETE CASCADE
      )
    `);

    // Create appointments table
    await queryRunner.query(`
      CREATE TABLE appointments (
        appointment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        doctor_id UUID NOT NULL,
        patient_id UUID NOT NULL,
        token_number INTEGER UNIQUE NOT NULL,
        date DATE NOT NULL,
        time_slot VARCHAR NOT NULL,
        consulting_type VARCHAR(10) NOT NULL,
        status VARCHAR(15) DEFAULT 'PENDING',
        expected_consulting_time_minutes INTEGER,
        patient_complaint TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id) ON DELETE CASCADE,
        FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE
      )
    `);

    // Create feedback table
    await queryRunner.query(`
      CREATE TABLE feedback (
        feedback_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        appointment_id UUID UNIQUE NOT NULL,
        rating_consulting INTEGER NOT NULL,
        rating_hospital INTEGER NOT NULL,
        rating_waiting_time INTEGER NOT NULL,
        comments TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE feedback`);
    await queryRunner.query(`DROP TABLE appointments`);
    await queryRunner.query(`DROP TABLE doctor_availability`);
    await queryRunner.query(`DROP TABLE doctor_service`);
    await queryRunner.query(`DROP TABLE services`);
    await queryRunner.query(`DROP TABLE doctors`);
    await queryRunner.query(`DROP TABLE patients`);
    await queryRunner.query(`DROP TABLE users`);
  }
}