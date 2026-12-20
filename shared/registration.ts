import { z } from 'zod'
import { accountNameValid, passwordValid } from './accountRules'
export const accountName=z.string().trim().refine(accountNameValid,'Գրիր անունդ՝ առնվազն երկու նիշով և առնվազն մեկ տառով։')
export const accountPassword=z.string().max(128).refine(passwordValid,'Ընտրիր առնվազն 8 նիշ պարունակող գաղտնաբառ։ Միայն բացատները բավարար չեն։')
export const registrationSchema = z.object({
  email: z.string().trim().email('Էլ․ հասցեի ձևաչափը սխալ է').max(254).transform(value => value.toLowerCase()),
  name: accountName,
  password: accountPassword,
  passwordConfirmation: z.string().min(1, 'Կրկնիր գաղտնաբառը'),
}).refine(value => value.password === value.passwordConfirmation, { path: ['passwordConfirmation'], message: 'Գաղտնաբառերը չեն համընկնում' })
