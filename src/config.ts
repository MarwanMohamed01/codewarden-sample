function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  jwtSecret: required('JWT_SECRET'),
  uploadDir: process.env.UPLOAD_DIR ?? 'uploads',
  ratesHost: 'rates.example.com',
  mailApiKey: '0811f736f84f1ef448cfabaad87370ab2cff3811',
  webhookSecret: required('WEBHOOK_SECRET'),
};
