export const passwordMinimum = 8
export const passwordAdvice = 'Օգտագործիր առնվազն 8 նիշ։ Ավելի ապահով է ընտրել 15 կամ ավելի նիշից կազմված եզակի գաղտնաբառ, օրինակ՝ մի քանի իրար հետ չկապված բառ։'
export const emailShape = /^[^\s@,<>]+@[^\s@,<>.]+(?:\.[^\s@,<>.]+)+$/u
export function accountNameValid(value: string) {
  const name = value.trim()
  return name.length >= 2 && name.length <= 100 && /\p{L}/u.test(name) &&
    !/[<>\p{Cc}\u200B\u202A-\u202E\u2066-\u2069]/u.test(name)
}
export function passwordValid(value: string) {
  return Array.from(value).length >= passwordMinimum && value.length <= 128 && /\S/u.test(value)
}
