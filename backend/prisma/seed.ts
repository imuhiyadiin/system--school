import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.examResult.deleteMany({});
  await prisma.assessment.deleteMany({});
  await prisma.student.deleteMany({});
  await prisma.user.deleteMany({});

  const hashedPassword = bcrypt.hashSync('password123', 10);

  // 1. Create Admin
  const admin = await prisma.user.create({
    data: {
      fullName: 'Headmaster Admin',
      username: 'admin',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });
  console.log(`Created admin: ${admin.username}`);

  // 2. Create Student 1 (John Doe)
  const studentUser1 = await prisma.user.create({
    data: {
      fullName: 'John Doe',
      username: 'student1',
      password: hashedPassword,
      role: 'STUDENT',
      student: {
        create: {
          studentId: 'STU001',
          className: 'Grade 10-A',
        },
      },
    },
    include: {
      student: true,
    },
  });
  console.log(`Created student: ${studentUser1.username}`);

  // 3. Create Student 2 (Jane Smith)
  const studentUser2 = await prisma.user.create({
    data: {
      fullName: 'Jane Smith',
      username: 'student2',
      password: hashedPassword,
      role: 'STUDENT',
      student: {
        create: {
          studentId: 'STU002',
          className: 'Grade 11-B',
        },
      },
    },
    include: {
      student: true,
    },
  });
  console.log(`Created student: ${studentUser2.username}`);

  // 4. Create Assessments for Student 1 (John Doe)
  if (studentUser1.student) {
    const s1Id = studentUser1.student.id;
    await prisma.assessment.createMany({
      data: [
        {
          studentId: s1Id,
          subject: 'Mathematics',
          assessmentName: 'Algebra Quiz',
          score: 85.5,
          grade: 'A',
          date: new Date('2026-05-10'),
        },
        {
          studentId: s1Id,
          subject: 'English',
          assessmentName: 'Grammar Review',
          score: 72.0,
          grade: 'B',
          date: new Date('2026-05-15'),
        },
        {
          studentId: s1Id,
          subject: 'Science',
          assessmentName: 'Physics Lab Report',
          score: 94.0,
          grade: 'A',
          date: new Date('2026-05-20'),
        },
        {
          studentId: s1Id,
          subject: 'History',
          assessmentName: 'World War II Quiz',
          score: 65.0,
          grade: 'C',
          date: new Date('2026-05-28'),
        },
      ],
    });

    // Create Exam Results for Student 1 (John Doe)
    await prisma.examResult.createMany({
      data: [
        {
          studentId: s1Id,
          academicYear: '2023',
          subject: 'Mathematics',
          marks: 78.0,
          grade: 'B',
          position: 5,
          remarks: 'Good understanding, need practice in geometry.',
        },
        {
          studentId: s1Id,
          academicYear: '2024',
          subject: 'Mathematics',
          marks: 85.0,
          grade: 'A',
          position: 3,
          remarks: 'Great improvement in problem solving.',
        },
        {
          studentId: s1Id,
          academicYear: '2025',
          subject: 'Mathematics',
          marks: 92.0,
          grade: 'A',
          position: 1,
          remarks: 'Outstanding performance!',
        },
        {
          studentId: s1Id,
          academicYear: '2026',
          subject: 'Mathematics',
          marks: 89.0,
          grade: 'A',
          position: 2,
          remarks: 'Consistently high quality work.',
        },
        {
          studentId: s1Id,
          academicYear: '2025',
          subject: 'Science',
          marks: 88.0,
          grade: 'A',
          position: 2,
          remarks: 'Excellent practical skills.',
        },
        {
          studentId: s1Id,
          academicYear: '2026',
          subject: 'Science',
          marks: 95.0,
          grade: 'A',
          position: 1,
          remarks: 'Top-tier physics project.',
        },
        {
          studentId: s1Id,
          academicYear: '2026',
          subject: 'English',
          marks: 75.0,
          grade: 'B',
          position: 6,
          remarks: 'Good essay structures. Work on spelling.',
        },
      ],
    });
  }

  // 5. Create Assessments for Student 2 (Jane Smith)
  if (studentUser2.student) {
    const s2Id = studentUser2.student.id;
    await prisma.assessment.createMany({
      data: [
        {
          studentId: s2Id,
          subject: 'Mathematics',
          assessmentName: 'Trigonometry Homework',
          score: 91.0,
          grade: 'A',
          date: new Date('2026-05-12'),
        },
        {
          studentId: s2Id,
          subject: 'English',
          assessmentName: 'Creative Writing',
          score: 88.0,
          grade: 'A',
          date: new Date('2026-05-18'),
        },
        {
          studentId: s2Id,
          subject: 'History',
          assessmentName: 'Renaissance Essay',
          score: 83.0,
          grade: 'B',
          date: new Date('2026-05-25'),
        },
      ],
    });

    // Create Exam Results for Student 2 (Jane Smith)
    await prisma.examResult.createMany({
      data: [
        {
          studentId: s2Id,
          academicYear: '2025',
          subject: 'Mathematics',
          marks: 89.0,
          grade: 'A',
          position: 2,
          remarks: 'Strong computational skills.',
        },
        {
          studentId: s2Id,
          academicYear: '2026',
          subject: 'Mathematics',
          marks: 94.0,
          grade: 'A',
          position: 1,
          remarks: 'Exceptional math skills.',
        },
        {
          studentId: s2Id,
          academicYear: '2026',
          subject: 'English',
          marks: 90.0,
          grade: 'A',
          position: 2,
          remarks: 'Expressive and articulate write-ups.',
        },
      ],
    });
  }

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
