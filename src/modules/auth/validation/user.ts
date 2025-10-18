import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export function maskEmail(email: string) {
  const [name, domain] = email.split('@');
  const [domainName, domainExt] = domain.split('.');

  const maskedName =
    name.length > 1 ? name[0] + '*'.repeat(name.length - 1) : '*';
  const maskedDomain =
    domainName.length > 1
      ? domainName[0] + '*'.repeat(domainName.length - 1)
      : '*';

  return `${maskedName}@${maskedDomain}.${domainExt}`;
}

export type LoginInput = z.infer<typeof loginSchema>;
