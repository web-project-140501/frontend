// The options a variant can have. The first one is the main choice, and each other one shows
// only what exists for the choices above it.
// To add one, such as RAM, add its type and label here.
export const optionLabels = {
  color: 'رنگ',
  size: 'سایز',
}
export type OptionType = keyof typeof optionLabels
export const optionTypes = Object.keys(optionLabels) as OptionType[]
