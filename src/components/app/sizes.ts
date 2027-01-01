export const sizes = [10, 25, 50, 100, 500];
export const pageSize = (value?: string) => (sizes.includes(Number(value)) ? Number(value) : 100);