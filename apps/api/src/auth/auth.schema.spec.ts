import { loginSchema, registerSchema } from './auth.schema.js';

describe('auth schemas', () => {
  it('cleans the email before checking it', () => {
    const result = registerSchema.parse({
      email: '  Denys@Test.dev ',
      password: 'long-enough',
    });

    expect(result.email).toBe('denys@test.dev');
  });

  it('rejects a bad email', () => {
    const body = { email: 'not-an-email', password: 'long-enough' };

    expect(registerSchema.safeParse(body).success).toBe(false);
  });

  it('needs 8 characters to register, but not to log in', () => {
    const body = { email: 'denys@test.dev', password: 'short' };

    expect(registerSchema.safeParse(body).success).toBe(false);
    expect(loginSchema.safeParse(body).success).toBe(true);
  });
});
