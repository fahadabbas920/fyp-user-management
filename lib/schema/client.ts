import { z } from 'zod';

const dateRegex = /^(0[1-9]|[12][0-9]|3[01])-(0[1-9]|1[0-2])-(\d{4})$/;

export const clientSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(5, 'Phone number is too short'),
  full_address: z.string().min(5, 'Address must be at least 5 characters'),
  date_of_birth: z
    .string()
    .min(1, 'Date of birth is required')
    .regex(dateRegex, 'Date must be in DD-MM-YYYY format')
    .refine(date => {
      const [day, month, year] = date.split('-').map(Number);
      const dateObj = new Date(year, month - 1, day);
      return (
        dateObj.getDate() === day &&
        dateObj.getMonth() === month - 1 &&
        dateObj.getFullYear() === year &&
        year >= 1900 &&
        dateObj <= new Date()
      );
    }, 'Please enter a valid date'),
  cnic: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^\d{13}$/.test(val.replace(/-/g, '')),
      'CNIC must be 13 digits (format: 12345-1234567-1 or 1234567890123)'
    ),
});
